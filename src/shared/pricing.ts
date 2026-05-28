// DeepSeek 模型定价 (单位: 元/百万Token)
export const MODEL_PRICING: Record<string, { input: number; output: number }> = {
  'deepseek-chat': { input: 2, output: 8 },
  'deepseek-reasoner': { input: 4, output: 16 },
};

// 默认模型（用于估算）
export const DEFAULT_MODEL = 'deepseek-chat';

// 估算 Token 数时使用的平均价格 (元/百万Token)
// 假设 70% 输入 + 30% 输出 的混合价格
export function getBlendedPrice(model: string): number {
  const pricing = MODEL_PRICING[model] ?? MODEL_PRICING[DEFAULT_MODEL];
  return pricing.input * 0.7 + pricing.output * 0.3;
}

// 从金额差估算 Token 数
export function estimateTokens(costCNY: number, model: string): number {
  const blendedPrice = getBlendedPrice(model);
  if (blendedPrice <= 0) return 0;
  // costCNY = tokens * blendedPrice / 1_000_000
  return Math.round((costCNY / blendedPrice) * 1_000_000);
}
