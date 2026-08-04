// Re-snapshot the question bank into public/questions.json.
// Usage: node scripts/fetch-questions.mjs
import { writeFileSync } from 'node:fs'

const URL =
  process.env.QUESTIONS_URL ||
  'https://api.jsonsilo.com/public/942c3c3b-3a0c-4be3-81c2-12029def19f5'

const res = await fetch(URL)
if (!res.ok) throw new Error('Fetch failed: ' + res.status)
const d = await res.json()

const clean = (arr = []) =>
  arr
    .map((i) => ({
      id: i.id,
      domain: i.domain,
      difficulty: i.difficulty,
      question: {
        choices: i.question?.choices,
        question: i.question?.question,
        paragraph:
          i.question?.paragraph && i.question.paragraph !== 'null'
            ? i.question.paragraph
            : null,
        explanation:
          i.question?.explanation && i.question.explanation !== 'null'
            ? i.question.explanation
            : '',
        correct_answer: i.question?.correct_answer,
      },
    }))
    .filter((i) => i.question.question && i.question.choices && i.question.correct_answer)

const out = { math: clean(d.math), english: clean(d.english) }
writeFileSync(new URL('../public/questions.json', import.meta.url), JSON.stringify(out))
console.log(`Wrote math=${out.math.length} english=${out.english.length}`)
