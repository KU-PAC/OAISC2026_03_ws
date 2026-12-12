import { guide } from './content';

// Source-aligned evidence. Interpretations and proposed practice are kept separate from observations.
export const research = {
  title: guide.title,
  subtitle: '国内の利用実態・検証技能と、海外実験研究からの示唆',
  question: '生成AIの普及は、学生本人の能力形成につながるか。',
  thesis: 'AI利用中の課題遂行と、AIなしの独立遂行を分けて評価する。',
  scope: '提供レポートを再構成した研究レビュー。新規の実証研究ではない。',
  limitation: '調査の母集団・設問、実験の対象・支援設計・評価時点が異なる。日本の大学生全体への因果的な一般化はできない。',
  proposal: 'Human–AI sandwich は元レポートによる統合提案。効果が確立した固有の学習法ではない。',
} as const;
export const knowledgeGap = [
  { label: 'ファクトチェック方法を知らない', lines: ['ファクトチェック', '方法を知らない'], value: 60.9 },
  { label: 'AI生成文の引用方法を知らない', lines: ['AI生成文の引用', '方法を知らない'], value: 63.4 },
] as const;
export const gapNote = '仙台大学AI教育研究チーム（2025）、pp.56・59。2025年3月、生成AIを利用する大学・大学院生 n=1,148、Web調査・自己申告。別々の設問であり合計しない。技能テストの不合格率ではない。';
// Bastani et al. (2025), Table 1. Original scores: 0–1; display units: score points (×100).
export const effects = [
  { tool: 'GPT Base', stage: '練習・AIあり', short: 'Base｜練習', value: 13.7, se: 3.1, assisted: true },
  { tool: 'GPT Base', stage: '試験・AIなし', short: 'Base｜無AI試験', value: -5.4, se: 2.2, assisted: false },
  { tool: 'GPT Tutor', stage: '練習・AIあり', short: 'Tutor｜練習', value: 36.1, se: 3.2, assisted: true },
  { tool: 'GPT Tutor', stage: '試験・AIなし', short: 'Tutor｜無AI試験', value: -.4, se: 1.3, assisted: false },
] as const;
export const effectNote = 'Bastani et al.（2025）, Table 1。トルコの高校数学・約1,000人、クラス単位のRCT。対照群との差を得点（0〜1）×100のポイントで表示。線は95%CIの正規近似（係数±1.96×クラスでクラスタ化したSE）。相対変化率ではない。';
export const positiveStudy = {
  author: 'Kestin et al.（2025）',
  population: '米国・大学物理、分析対象194人',
  design: '対面授業との2単元の無作為化クロスオーバー比較',
  result: '構造化AIチューターで直後の成績が改善',
  limit: '単一大学・2単元。長期保持の検証ではない。',
} as const;
export const mechanisms = [
  { name: '認知活動の代替', input: '解答・文章の代行', process: '思考・想起・練習を省略', outcome: '独立遂行を損なう可能性' },
  { name: '認知活動の補完', input: 'ヒント・質問・反論', process: '自己説明・比較・修正', outcome: '理解・転移を支える可能性' },
] as const;
export const evidenceLevels = [
  { design: '国内の利用調査', observes: '利用経験・用途・自己申告', limit: '学習効果の因果推定ではない' },
  { design: '授業の事前事後比較', observes: '授業前後の指標の変化', limit: '授業・指導等の効果を分離しにくい' },
  { design: '無作為化比較試験（RCT）', observes: '特定条件での介入効果', limit: '対象・教材・支援設計の適用範囲に注意' },
] as const;
export const references = [
  { id: 1, key: 'coop60', short: '全国大学生協連（2025）第60回概要報告', title: '全国大学生協連「第60回学生生活実態調査 概要報告」', url: 'https://www.univcoop.or.jp/vision/vision_493.html', detail: '2024年10〜11月、30大学生協 n=11,590。2023年46.7%、2024年68.2%。' },
  { id: 2, key: 'coop61', short: '全国大学生協連（2026）第61回概要報告', title: '全国大学生協連「第61回学生生活実態調査 概要報告」', url: 'https://www.univcoop.or.jp/vision/vision_1896.html', detail: '2025年10〜11月、30大学生協 n=13,277。利用経験92.2%。標本構成に変化あり。' },
  { id: 3, key: 'sendai', short: '仙台大学AI教育研究チーム（2025）pp.56・59', title: '仙台大学「生成AIの教育利用状況と意識に関する全国調査 2024年－2025年比較調査」', url: 'https://www.sendaidaigaku.jp/dnt2/_sendaidaigaku/access/nic_img/1/files/2025_AI-report.pdf', detail: '2025年3月のWeb調査。AIを利用する大学・大学院生 n=1,148。引用・ファクトチェック知識を自己申告。' },
  { id: 4, key: 'bastani', short: 'Bastani et al.（2025）, PNAS, Table 1', title: 'Bastani et al. (2025). Generative AI without guardrails can harm learning: Evidence from high school mathematics.', url: 'https://doi.org/10.1073/pnas.2422633122', detail: '査読論文。トルコの高校数学RCT。練習とAIなしの試験を分離。Table 1の係数とSEを図示。' },
  { id: 5, key: 'kestin', short: 'Kestin et al.（2025）, Scientific Reports 15:17458', title: 'Kestin et al. (2025). AI tutoring outperforms in-class active learning.', url: 'https://doi.org/10.1038/s41598-025-97652-6', detail: '査読論文。大学物理・分析対象194人のクロスオーバー試験。本文はPMC12179260でも照合。長期保持を検証した研究ではない。' },
] as const;
export const videoConfig = {
  fps: 30, seconds: 60, frames: 1800,
  stills: [120, 360, 600, 780, 1080, 1440, 1710], poster: 1440,
  chapters: [
    { from: 0, to: 240, label: '普及', title: '生成AIの利用経験は急速に拡大した', subtitle: '研究上の問い：普及は、学生本人の能力形成につながるか。' },
    { from: 240, to: 480, label: '検証技能', title: '利用経験と、検証・引用の知識は別である', subtitle: '普及の次に問われるのは、出力の根拠を確かめる技能。' },
    { from: 480, to: 900, label: '学習効果', title: 'AI使用中と、使用後で結果が異なる', subtitle: '同じ実験の「練習」と「AIなしの試験」を比較する。' },
    { from: 900, to: 1260, label: '支援設計', title: '効果を左右するのは、認知活動への関わり方', subtitle: '結果は一様ではない。構造化AIチューターによる改善例もある。' },
    { from: 1260, to: 1620, label: '実践モデル', title: '自力の思考を、AIとの検討の前後に置く', subtitle: '元レポートの統合提案：Human–AI sandwich' },
    { from: 1620, to: 1800, label: '評価', title: '成果物と、本人の能力を分けて評価する', subtitle: '時間・品質に加え、AIなしの遅延テストと説明・転移を記録する。' },
  ],
} as const;
