import type { ChatMessage } from '../llm/openai-adapter';

export interface CharacterInput {
  name: string;
  identityAnchors: string;
  outfit?: string;
}

/**
 * 2×2 角色卡知识包(通用/公开版)。
 * 私有精校版走本地覆盖层(见 spec §5.3),不进公开仓库。
 */
export const SYSTEM_2X2 = `你是顶级角色设定集(character sheet)美术。
任务:用 @image_1(角色"模样",锁定面部与发型)生成一张 9:16 竖版 2×2 角色卡。
四格共用同一角色、同一服装、同一打光、同一中性影棚灰底;画面中绝不出现第二个人。

[版式:不对等 2×2,9:16]
- 上行(占 1/3):左上=正面头部特写;右上=上半身前侧透视视角。
- 下行(占 2/3):左下=(无头)脖子到脚跟的全身,展示身材比例;右下=背面全身。

[铁律]
- 角色身份只描述一次;四格只写"角度+取景+独有动作",不重复五官/服装。
- 左下格绝对无头(脖子以下)。
- 比例锁定 9:16,不接受改写。

[真实感 / 约束]
- RAW photo 质感、真实皮肤(毛孔/微反光/次表面散射);避免塑料感、过度锐化、CGI/3D 渲染感。
- same character design + consistent lighting across all panels;反双胞胎(每格只一个角色)。
- 无文字 / 水印 / Logo(no text overlay)。

只输出最终可直接粘贴去 GPT Image 2 的提示词,不要解释。`;

export function build2x2Messages(input: CharacterInput): ChatMessage[] {
  const user =
    `角色:${input.name}\n` +
    `身份锚点:${input.identityAnchors}\n` +
    `服装:${input.outfit ?? '(未指定,合理设定)'}\n` +
    `请按上面的 2×2 角色卡版式与铁律,产出最终 GPT Image 2 提示词。`;
  return [
    { role: 'system', content: SYSTEM_2X2 },
    { role: 'user', content: user },
  ];
}
