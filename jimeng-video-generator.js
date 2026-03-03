#!/usr/bin/env node

/**
 * 即梦AI视频生成工具 (使用官方SDK)
 * 使用火山引擎官方SDK生成视频
 */

const { Service, Signer } = require('@volcengine/openapi');
const https = require('https');
const fs = require('fs');
const path = require('path');

// 配置信息 - 从环境变量读取
const CONFIG = {
  accessKeyId: process.env.VOLCENGINE_ACCESS_KEY_ID || 'YOUR_ACCESS_KEY_ID',
  secretKey: process.env.VOLCENGINE_SECRET_KEY || 'YOUR_SECRET_KEY'
};

/**
 * 发送签名请求
 */
async function sendSignedRequest(action, body) {
  return new Promise((resolve, reject) => {
    const bodyStr = JSON.stringify(body);
    const query = `Action=${action}&Version=2022-08-31`;
    
    const requestData = {
      region: 'cn-north-1',
      method: 'POST',
      pathname: '/',
      query: { Action: action, Version: '2022-08-31' },
      headers: {
        'Host': 'visual.volcengineapi.com',
        'Content-Type': 'application/json'
      },
      body: bodyStr
    };
    
    // 使用Signer进行签名
    const signer = new Signer(requestData, 'cv');
    signer.addAuthorization({
      accessKeyId: CONFIG.accessKeyId,
      secretKey: CONFIG.secretKey
    });
    
    const options = {
      hostname: 'visual.volcengineapi.com',
      path: `/?${query}`,
      method: 'POST',
      headers: {
        ...requestData.headers,
        'Content-Length': Buffer.byteLength(bodyStr)
      }
    };
    
    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(new Error(`解析响应失败: ${data}`));
        }
      });
    });
    
    req.on('error', reject);
    req.write(bodyStr);
    req.end();
  });
}

/**
 * 提交视频生成任务
 */
async function submitVideoTask(options) {
  const {
    prompt = '',
    imageBase64 = null,
    imageUrl = null,
    seed = -1,
    frames = 121,
    aspectRatio = '16:9'
  } = options;
  
  const body = {
    req_key: 'jimeng_t2v_v30',  // 720P文生视频
    seed,
    frames,
    aspect_ratio: aspectRatio
  };
  
  if (prompt) {
    body.prompt = prompt;
  }
  
  if (imageBase64) {
    body.binary_data_base64 = [imageBase64];
  } else if (imageUrl) {
    body.image_urls = [imageUrl];
  }
  
  return sendSignedRequest('CVSync2AsyncSubmitTask', body);
}

/**
 * 查询任务状态
 */
async function queryTaskStatus(taskId) {
  const body = {
    req_key: 'jimeng_t2v_v30',  // 720P文生视频
    task_id: taskId
  };
  
  return sendSignedRequest('CVSync2AsyncGetResult', body);
}

/**
 * 下载视频
 */
async function downloadVideo(url, outputPath) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      const fileStream = fs.createWriteStream(outputPath);
      res.pipe(fileStream);
      fileStream.on('finish', () => {
        fileStream.close();
        resolve(outputPath);
      });
    }).on('error', reject);
  });
}

/**
 * 主函数：生成视频
 */
async function generateVideo(options) {
  console.log('🎬 开始生成视频...');
  console.log('提示词:', options.prompt || '(图生视频)');
  
  // 1. 提交任务
  const submitResult = await submitVideoTask(options);
  
  console.log('API响应:', JSON.stringify(submitResult, null, 2));
  
  // 检查响应格式
  if (submitResult.ResponseMetadata && submitResult.ResponseMetadata.Error) {
    throw new Error(`API错误: ${submitResult.ResponseMetadata.Error.Message}`);
  }
  
  if (!submitResult.Result || submitResult.Result.code !== 10000) {
    throw new Error(`提交任务失败: ${JSON.stringify(submitResult)}`);
  }
  
  const taskId = submitResult.Result.data.task_id;
  console.log('✅ 任务已提交，ID:', taskId);
  console.log('⏳ 等待生成中...');
  
  // 2. 轮询任务状态
  let attempts = 0;
  const maxAttempts = 60;
  
  while (attempts < maxAttempts) {
    await new Promise(resolve => setTimeout(resolve, 5000));
    
    const statusResult = await queryTaskStatus(taskId);
    
    if (statusResult.ResponseMetadata && statusResult.ResponseMetadata.Error) {
      throw new Error(`查询失败: ${statusResult.ResponseMetadata.Error.Message}`);
    }
    
    if (!statusResult.Result || statusResult.Result.code !== 10000) {
      throw new Error(`查询任务失败: ${JSON.stringify(statusResult)}`);
    }
    
    const status = statusResult.Result.data.status;
    
    if (status === 'done') {
      console.log('✅ 视频生成完成！');
      const videoUrl = statusResult.Result.data.video_urls[0];
      
      // 3. 下载视频
      const outputDir = path.join(process.env.HOME, '.openclaw/media/generated');
      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }
      
      const filename = `jimeng_${Date.now()}.mp4`;
      const outputPath = path.join(outputDir, filename);
      
      console.log('📥 正在下载视频...');
      await downloadVideo(videoUrl, outputPath);
      console.log('✅ 视频已保存:', outputPath);
      
      return {
        success: true,
        videoPath: outputPath,
        videoUrl
      };
    } else if (status === 'failed') {
      throw new Error('视频生成失败');
    }
    
    attempts++;
    console.log(`⏳ 生成中... (${attempts}/${maxAttempts})`);
  }
  
  throw new Error('生成超时');
}

// 命令行调用
if (require.main === module) {
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    console.log('用法:');
    console.log('  node jimeng-video-generator.js "提示词"');
    console.log('  node jimeng-video-generator.js --image /path/to/image.jpg "提示词"');
    process.exit(1);
  }
  
  const options = {};
  
  if (args[0] === '--image') {
    const imagePath = args[1];
    const imageBuffer = fs.readFileSync(imagePath);
    options.imageBase64 = imageBuffer.toString('base64');
    options.prompt = args[2] || '';
  } else {
    options.prompt = args[0];
  }
  
  generateVideo(options)
    .then(result => {
      console.log('\n🎉 完成！');
      console.log('视频路径:', result.videoPath);
    })
    .catch(err => {
      console.error('❌ 错误:', err.message);
      process.exit(1);
    });
}

module.exports = { generateVideo, submitVideoTask, queryTaskStatus };
