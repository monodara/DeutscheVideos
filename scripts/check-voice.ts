// 交付前的配音检查("先配音,再定时长"的集,E06 起)。
// 读取 src/data/<stem>.ts:VOICE_SCENES 里的每句都要有 mp3、id 不重复;
// 每个场景(导出 Sx = layout(...),或多段场景导出 Sx_SEGMENTS)不能有估算时长,
// 且最后一句结束后至少留 MIN_SLACK 帧,不会被下一个场景切掉。
//
// 用法: npx tsx scripts/check-voice.ts stehen

import {existsSync} from 'fs';
import {join} from 'path';

const MIN_SLACK = 20;

type Laid = {duration: number; end: Record<string, number>; estimated: string[]};
type VCue = {id: string};

async function main() {
  const stem = process.argv[2];
  if (!stem) {
    console.error('用法: npx tsx scripts/check-voice.ts <stem>');
    process.exit(1);
  }
  const data = await import(`../src/data/${stem}`);
  const scenes: {scene: string; cues: VCue[]}[] = data.VOICE_SCENES;
  const problems: string[] = [];

  const checkLaid = (name: string, laid: Laid, cues: VCue[]) => {
    if (laid.estimated.length) problems.push(`${name}: 时长是估算的 ${laid.estimated.join(', ')}(先跑 synth-cues.ts)`);
    const last = cues[cues.length - 1].id;
    const slack = laid.duration - laid.end[last];
    if (slack < MIN_SLACK) problems.push(`${name}: 最后一句 ${last} 结束后只剩 ${slack} 帧`);
  };

  for (const s of scenes) {
    const segs = data[`${s.scene}_SEGMENTS`] as {key: string; laid: Laid; cues: VCue[]}[] | undefined;
    const laid = data[s.scene] as Laid | undefined;
    if (segs) segs.forEach((g) => checkLaid(`${s.scene}/${g.key}`, g.laid, g.cues));
    else if (laid?.end) checkLaid(s.scene, laid, s.cues);
    else problems.push(`${s.scene}: 数据里没有导出 ${s.scene} 或 ${s.scene}_SEGMENTS`);
  }

  const all = scenes.flatMap((s) => s.cues);
  const ids = all.map((c) => c.id);
  const dup = [...new Set(ids.filter((x, i) => ids.indexOf(x) !== i))];
  if (dup.length) problems.push(`id 重复: ${dup.join(', ')}`);
  const audioDir = join(__dirname, '..', 'public', 'audio', stem);
  const missing = ids.filter((id) => !existsSync(join(audioDir, `${id}.mp3`)));
  if (missing.length) problems.push(`缺音频: ${missing.join(', ')}`);

  console.log(`${stem}: ${scenes.length} 个场景,${all.length} 句旁白`);
  if (problems.length) {
    problems.forEach((p) => console.log(`问题 ${p}`));
    process.exit(1);
  }
  console.log('全部通过');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
