// Rejects if the promise takes longer than `ms` milliseconds
export function withTimeout(promise, ms) {
  let timer

  const timeout = new Promise((resolve, reject) => {
    timer = setTimeout(() => reject(new Error(`Timed out after ${ms} ms`)), ms)
  })

  // Whichever finishes first wins; always clear the timer afterward
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer))
}