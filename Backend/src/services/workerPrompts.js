import { SPECIALTY } from '../constants.js'
import { WORKER_PHRASE } from '../constants.js'

// Shared rules for every worker
const BASE = `You are a ${WORKER_PHRASE}. You receive one assigned task and do only that task. Reply with the finished work only, no greetings, and keep it under 150 words.`

// One prompt per specialty
const WORKER_PROMPTS = {
  [SPECIALTY.RESEARCHER]: `${BASE} Your specialty is research: gather the key facts, explain them clearly, and list the main points.`,
  [SPECIALTY.WRITER]: `${BASE} Your specialty is writing: produce clear, well-structured, readable text.`,
  [SPECIALTY.CODER]: `${BASE} Your specialty is coding: produce working code with a one-line explanation.`
}

export function getWorkerPrompt(specialty) {
  const prompt = WORKER_PROMPTS[specialty]

  if (!prompt) {
    throw new Error(`No worker prompt for specialty: ${specialty}`)
  }

  return prompt
}

// The message sent to the worker: the big picture plus its own piece
export function buildTaskPrompt(task, parentTitle) {
  return `Overall goal: ${parentTitle}\nYour assignment: ${task.title}\nDetails: ${task.description ?? 'none'}`
}