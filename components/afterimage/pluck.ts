export const pluckDuration = 1.65;

export function pluckBuffer(ctx: BaseAudioContext, frequency: number) {
  const rate = ctx.sampleRate;
  const buffer = ctx.createBuffer(1, rate * pluckDuration, rate);
  const data = buffer.getChannelData(0);
  const delay = Math.round(rate / frequency);
  const noise = Float32Array.from({ length: delay }, () => Math.random() * 2 - 1);
  for (let i = 0; i < data.length; i++) {
    const j = i % delay;
    noise[j] = (noise[j] + noise[(j + 1) % delay]) * .4985;
    data[i] = noise[j] * Math.min(1, i / 45) * Math.exp(-2.65 * i / rate);
  }
  return buffer;
}
