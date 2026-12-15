# deliveryai-demo-006

[DeliveryAI-Demo:p-yf1nu6zke8z6p2osnaco] 用于体验 DeliveryAI 从需求澄清到发布的完整研发协作流程。

## 夜间模式原型

`prototype/` 目录包含「支持夜间模式」需求的可预览原型（纯静态 HTML + CSS + 原生 JS，无构建步骤、无外部依赖）。

本地预览：

```bash
python3 -m http.server 3000 --directory prototype
```

访问 `http://127.0.0.1:3000/`。详细说明见 [`prototype/README.md`](prototype/README.md)。
