# 公网免费试用部署说明：Render

这份说明用于把名字生成器部署成一个公网网页。部署后，别人不需要和你在同一个局域网，电脑和手机都可以直接打开网址使用。

## 部署效果

部署完成后，你会得到一个类似下面的网址：

```text
https://你的项目名.onrender.com
```

别人打开这个网址后：

- 不填 API Key：可以使用本地生成，也可以尝试 `Free QWQ` 免费公共接口。
- 填自己的 API Key：可以使用 DeepSeek、智谱 AI、通义千问、OpenAI 等接口。
- API Key 保存在使用者自己的浏览器里，不写入服务器文件。

## 费用说明

Render 免费服务可以先用于试用，通常不需要一开始付费。

需要接受的限制：

- 免费服务可能会休眠，第一次打开会比较慢。
- 免费额度和平台规则可能变化。
- 国内访问速度不一定稳定。
- 公共免费 API 不保证稳定，失败时可以切换成本地生成或让用户填写自己的 API Key。

## 重要安全提醒

不要把你的私人 API Key 写进 `.env` 后上传。

当前推荐方式是：

```text
用户打开网页
→ 用户在 AI 增强配置里填写自己的 API Key
→ 本次请求由后端转发
→ 服务器不长期保存用户 API Key
```

`.gitignore` 已经忽略 `.env` 和 `node_modules`，正常上传 GitHub 时不会包含你的私人配置。

## 第一步：准备 GitHub 仓库

1. 登录 GitHub。
2. 新建一个仓库，例如 `name-generator`。
3. 把本项目这些文件上传到仓库：

```text
server.js
package.json
package-lock.json
render.yaml
.gitignore
.env.example
public/
README-分享使用说明.md
公网免费部署-Render.md
```

不要上传：

```text
.env
node_modules/
*.zip
```

## 第二步：Render 创建服务

1. 打开 Render 官网并登录。
2. 选择 `New`。
3. 选择 `Web Service`。
4. 连接你的 GitHub 仓库。
5. 选择刚刚上传的 `name-generator` 仓库。
6. 如果 Render 识别到 `render.yaml`，按提示创建即可。

如果需要手动填写，使用下面配置：

```text
Environment: Node
Build Command: npm ci
Start Command: npm start
Plan: Free
```

环境变量可以不填私人 API Key。只建议填写：

```text
HOST=0.0.0.0
NODE_VERSION=20
```

## 第三步：测试

部署成功后，Render 会给你一个公网地址。

测试方法：

1. 用电脑打开 Render 给的网址。
2. 点击生成，确认本地生成可用。
3. 点击 `AI 增强 > 配置`。
4. 选择 `Free QWQ`，确认公共免费接口能尝试使用。
5. 手机用流量或其他 Wi-Fi 打开同一个网址，确认不依赖局域网。

## 发给别人

你只需要把 Render 的网址发给别人。

建议附上这句话：

```text
打开后可直接生成名字；如果要使用更稳定的 AI 效果，请在「AI 增强 > 配置」里填写你自己的 API Key。
```

## 后续升级

如果免费版本试用效果不错，可以再考虑：

- 绑定自己的域名。
- 改成 PWA，让手机可以添加到桌面。
- 换成国内云服务器，提高国内访问稳定性。
- 增加用户协议和隐私说明。
