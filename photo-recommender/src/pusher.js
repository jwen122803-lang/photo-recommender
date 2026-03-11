// 飞书推送 - 使用 OpenClaw message 工具
class FeishuPusher {
  constructor(channel) {
    this.channel = channel || 'feishu';
  }

  // 构建推送消息内容
  buildMessage(recommendation, pageUrl) {
    const { date, weather, main, alternatives } = recommendation;
    
    return {
      msg_type: 'interactive',
      card: {
        header: {
          title: {
            tag: 'plain_text',
            content: `📸 明日摄影建议 · ${date}`
          },
          template: 'blue'
        },
        elements: [
          {
            tag: 'div',
            text: {
              tag: 'lark_md',
              content: `**今日亮点：**${main.topic}\n**风格：**${main.style}\n**地点：**${main.spot.name}`
            }
          },
          {
            tag: 'div',
            text: {
              tag: 'lark_md',
              content: `**天气：**${weather.weather} ${weather.temp}°C\n**黄金时刻：**查看详情`
            }
          },
          {
            tag: 'hr'
          },
          {
            tag: 'div',
            text: {
              tag: 'lark_md',
              content: `**备选方案：**\n1. ${alternatives[0]?.title || '暂无'}\n2. ${alternatives[1]?.title || '暂无'}`
            }
          },
          {
            tag: 'action',
            actions: [
              {
                tag: 'button',
                text: {
                  tag: 'plain_text',
                  content: '查看完整建议'
                },
                type: 'primary',
                url: pageUrl
              }
            ]
          }
        ]
      }
    };
  }

  // 构建纯文本消息（备用）
  buildTextMessage(recommendation, pageUrl) {
    const { date, weather, main, alternatives } = recommendation;
    
    return `📸 明日摄影建议 · ${date}

今日亮点：${main.topic}
风格：${main.style}
地点：${main.spot.name}

天气：${weather.weather} ${weather.temp}°C
黄金时刻：查看详情

备选方案：
1. ${alternatives[0]?.title || '暂无'}
2. ${alternatives[1]?.title || '暂无'}

查看完整建议：${pageUrl}`;
  }

  // 发送推送
  async push(recommendation, pageUrl) {
    const message = this.buildTextMessage(recommendation, pageUrl);
    
    // 返回消息内容，由调用者使用 message 工具发送
    return {
      channel: this.channel,
      content: message
    };
  }
}

module.exports = FeishuPusher;
