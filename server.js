require('dotenv').config();
const express = require('express');
const path = require('path');
const os = require('os');

const app = express();
const PORT = process.env.PORT || 3001;
const HOST = process.env.HOST || '0.0.0.0';

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ========== 本地名字数据库 ==========
const SURNAMES = [
  '李', '王', '张', '刘', '陈', '杨', '赵', '黄', '周', '吴',
  '徐', '孙', '胡', '朱', '高', '林', '何', '郭', '马', '罗',
  '梁', '宋', '郑', '谢', '韩', '唐', '冯', '于', '董', '萧',
  '程', '曹', '袁', '邓', '许', '傅', '沈', '曾', '彭', '吕',
  '苏', '卢', '蒋', '蔡', '贾', '丁', '魏', '薛', '叶', '阎',
  '余', '潘', '杜', '戴', '夏', '钟', '汪', '田', '任', '姜',
  '范', '方', '石', '姚', '谭', '廖', '邹', '熊', '金', '陆',
  '郝', '孔', '白', '崔', '康', '毛', '邱', '秦', '江', '史',
  '顾', '侯', '邵', '孟', '龙', '万', '段', '漕', '钱', '汤',
  '尹', '黎', '易', '常', '武', '乔', '贺', '赖', '龚', '文',
  '林', '沈', '墨', '风', '云', '秦', '楚', '燕', '韩', '赵',
  '司', '慕', '轩', '孤', '端', '欧', '尉', '司', '诸', '令',
];

const MALE_GIVEN_NAMES = [
  '伟', '强', '磊', '军', '勇', '明', '杰', '浩', '峰', '飞',
  '文', '博', '辉', '鹏', '彬', '涛', '宇', '志', '泽', '晨',
  '昊', '天', '毅', '恒', '凯', '睿', '辰', '炫', '龙', '威',
  '子轩', '子涵', '宇轩', '浩宇', '浩然', '梓豪', '俊杰', '志远',
  '天宇', '文博', '明杰', '云龙', '剑锋', '振东', '建国', '志强',
  '一鸣', '星河', '凌云', '北辰', '瑾瑜', '景行', '承志', '少卿',
  '无痕', '清风', '皓月', '长空', '暮白', '归远', '行之', '问柳',
  '墨尘', '孤舟', '听风', '念安', '白衣', '南风', '流年', '余笙',
  '长风', '离歌', '顾北', '西洲', '寒江', '千帆', '逐月', '破晓',
];

const FEMALE_GIVEN_NAMES = [
  '芳', '娟', '敏', '静', '丽', '燕', '玲', '婷', '雪', '梅',
  '琳', '萍', '红', '莲', '英', '华', '秀', '霞', '芝', '娥',
  '雨', '晴', '瑶', '萱', '薇', '彤', '蕾', '馨', '怡', '甜',
  '语嫣', '梦瑶', '雨晴', '紫萱', '若曦', '婉婷', '诗涵', '思颖',
  '语冰', '芷若', '清浅', '安然', '知夏', '以沫', '半夏', '初雪',
  '暮雪', '浅月', '云梦', '千寻', '若水', '灵素', '念慈', '听荷',
  '挽歌', '扶苏', '长安', '锦瑟', '华年', '未央', '朝歌', '晚晴',
  '花落', '惊鸿', '翩若', '游云', '映雪', '含烟', '凝霜', '沐晴',
];

const UNISEX_GIVEN_NAMES = [
  '子涵', '思远', '一鸣', '天赐', '嘉怡', '文轩', '明哲', '晨曦',
  '沐阳', '知鱼', '清和', '景明', '云舒', '致远', '明远', '怀瑾',
  '承恩', '守拙', '归真', '抱朴', '若愚', '大智', '知非', '行简',
];

// ========== 本地生成器 ==========
function randItem(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

function generateLocalNames({ surname, givenName, gender, count = 10 }) {
  const names = [];

  for (let i = 0; i < count; i++) {
    let s = surname || randItem(SURNAMES);
    let g = givenName;

    if (!g) {
      const actualGender = gender === 'random'
        ? (Math.random() < 0.5 ? 'male' : 'female')
        : gender;

      if (actualGender === 'male') {
        g = randItem(MALE_GIVEN_NAMES);
      } else {
        g = randItem(FEMALE_GIVEN_NAMES);
      }
    }

    const detectedGender = MALE_GIVEN_NAMES.includes(g) ? 'male'
      : FEMALE_GIVEN_NAMES.includes(g) ? 'female'
      : 'unisex';

    names.push({ surname: s, givenName: g, fullName: s + g, gender: detectedGender });
  }

  return { names };
}

// ========== AI 生成 ==========
function buildAIPrompt({ surname, givenName, description, gender, count }) {
  // 构造条件说明
  let conditions = [];
  if (surname) conditions.push(`姓氏：必须使用「${surname}」`);
  if (givenName) conditions.push(`名字核心字：必须以「${givenName}」为核心衍生变体名（2-4个字）`);
  if (gender && gender !== 'random') {
    conditions.push(`性别：${gender === 'male' ? '男性' : '女性'}`);
  }
  if (description) {
    conditions.push(`角色描述：${description}`);
  }

  // 判断场景
  const hasSurname = !!surname;
  const hasGiven = !!givenName;
  const hasDesc = !!description;

  let scenario = '';
  if (hasDesc && !hasSurname && !hasGiven) {
    scenario = '根据角色描述自由生成全名';
  } else if (hasSurname && hasGiven) {
    scenario = `固定姓「${surname}」，以「${givenName}」为核心衍生变体名`;
  } else if (hasSurname) {
    scenario = `固定姓「${surname}」，自由生成名`;
  } else if (hasGiven) {
    scenario = `以「${givenName}」为核心衍生变体名，姓氏自由`;
  } else {
    scenario = '自由生成全名';
  }

  return {
    systemPrompt: `你是一位精通中文起名的大师，擅长为各种角色生成有灵魂的名字。

核心原则：
1. 理解角色的本质、气质、时代背景，而不是机械地使用描述中的字面词汇
2. 名字要有意境和内涵，让人一听就能联想到角色的形象
3. 避免刻板印象和俗套（如铁匠不一定要叫"铁柱"，书生不一定要叫"文轩"）
4. 姓和名要搭配协调，读起来朗朗上口
5. 如果角色有背景故事，从故事中提炼核心气质（如命运、性格、经历）

${description ? `角色描述：${description}
从以上描述中理解角色的身份、性格、处境、时代背景，生成贴合角色气质的名字。` : ''}

输出格式要求（严格JSON）：
{
  "names": [
    { "surname": "姓", "givenName": "名", "fullName": "全名", "gender": "male或female", "meaning": "名字含义（1句话）" }
  ]
}

注意：
- 必须输出合法JSON，不要输出其他内容
- meaning字段解释名字的含义和角色气质的关联
- 生成恰好 ${count} 个名字`,

    userPrompt: `请生成 ${count} 个中文角色名。

场景：${scenario}
${conditions.length > 0 ? '条件：\n' + conditions.join('\n') : '不限条件，自由发挥。'}

要求有特色、有内涵，贴合角色。严格输出JSON。`,
  };
}

// 从AI回复中提取JSON
function extractJSON(text) {
  // 直接尝试解析
  try { return JSON.parse(text); } catch {}
  // 尝试提取 ```json ... ``` 块
  const m1 = text.match(/```json\s*([\s\S]*?)```/);
  if (m1) { try { return JSON.parse(m1[1]); } catch {} }
  // 尝试提取 { ... } 块
  const m2 = text.match(/\{[\s\S]*\}/);
  if (m2) { try { return JSON.parse(m2[0]); } catch {} }
  return null;
}

// ========== API 端点 ==========
const PROVIDERS = {
  freeqwu:{base:'https://api.suanli.cn/v1',model:'free:QwQ-32B',needKey:false},
  siliconflow:{base:'https://api.siliconflow.cn/v1',model:'Qwen/Qwen2-7B-Instruct'},
  zhipu:{base:'https://open.bigmodel.cn/api/paas/v4/',model:'GLM-4.7-Flash'},
  deepseek:{base:'https://api.deepseek.com/v1',model:'deepseek-chat'},
  moonshot:{base:'https://api.moonshot.cn/v1',model:'moonshot-v1-auto'},
  qwen:{base:'https://dashscope.aliyuncs.com/compatible-mode/v1',model:'qwen-turbo'},
  openai:{base:'https://api.openai.com/v1',model:'gpt-4o-mini'},
  claude:{base:'https://api.anthropic.com/v1',model:'claude-3-haiku-20240307'},
  gemini:{base:'https://generativelanguage.googleapis.com/v1beta',model:'gemini-1.5-flash'},
};

app.get('/healthz', (req, res) => {
  res.json({ ok: true, service: 'name-generator' });
});

app.post('/api/generate', async (req, res) => {
  try {
    const { surname, givenName, description, gender, count = 10, useAI, provider, apiKey, customBaseUrl } = req.body;
    const num = Math.min(Math.max(1, Number(count)), 50);

    const cfgProvider = provider || process.env.AI_PROVIDER || 'deepseek';
    const cfgKey = apiKey || process.env.AI_API_KEY;
    const isCustom = cfgProvider === 'custom';
    const p = PROVIDERS[cfgProvider];
    const isNoKey = p && p.needKey === false;
    const hasConfig = isCustom ? !!customBaseUrl : (!!cfgKey || isNoKey);

    if (hasConfig && useAI !== false) {
      try {
        const { systemPrompt, userPrompt } = buildAIPrompt({ surname, givenName, description, gender, count: num });
        const model = isCustom ? (req.body.model || 'qwen2.5:7b') : (process.env.AI_MODEL || (p ? p.model : 'deepseek-chat'));
        const baseURL = isCustom ? customBaseUrl : (process.env.AI_BASE_URL || (p ? p.base : ''));

        if (!baseURL) { res.status(400).json({ error: 'No base URL configured' }); return; }

        const headers = { 'Content-Type': 'application/json' };
        if (cfgKey) {
          headers['Authorization'] = `Bearer ${cfgKey}`;
        } else if (isNoKey) {
          // Free QWQ 等免费服务使用公共 demo key
          headers['Authorization'] = 'Bearer sk-W0rpStc95T7JVYVwDYc29IyirjtpPPby6SozFMQr17m8KWeo';
        } else {
          res.status(400).json({ error: 'No API key' }); return;
        }

        const response = await fetch(`${baseURL}/chat/completions`, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            model,
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userPrompt },
            ],
            temperature: 0.9,
            max_tokens: 2000,
          }),
        });

        if (response.ok) {
          const data = await response.json();
          const raw = data.choices[0].message.content;
          const result = extractJSON(raw);
          if (result && result.names) {
            res.json(result);
          } else {
            console.log(`[AI] ${cfgProvider} JSON解析失败，原始回复:`, raw.substring(0, 200));
          }
          return;
        } else {
          console.log(`[AI] ${cfgProvider} 请求失败: ${response.status} ${response.statusText}`);
        }
      } catch (e) {
        console.log(`[AI] ${cfgProvider} 请求异常:`, e.message);
        // AI 失败时回退到本地生成
      }
    }

    // 本地生成
    const result = generateLocalNames({ surname, givenName, gender, count: num });
    res.json(result);

  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

function getLocalIPs() {
  const nets = os.networkInterfaces();
  const ips = [];
  Object.values(nets).forEach(list => {
    (list || []).forEach(net => {
      if (net.family === 'IPv4' && !net.internal) ips.push(net.address);
    });
  });
  return ips;
}

app.listen(PORT, HOST, () => {
  console.log(`\n  ✨ 名字生成器已启动`);
  console.log(`  💻  电脑访问: http://localhost:${PORT}`);
  const ips = getLocalIPs();
  if (ips.length) {
    console.log(`  📱  手机同 Wi-Fi 访问:`);
    ips.forEach(ip => console.log(`      http://${ip}:${PORT}`));
  }
  console.log(`\n  提示：手机访问需要电脑和手机连接同一个 Wi-Fi，并允许防火墙放行 Node.js。\n`);
});
