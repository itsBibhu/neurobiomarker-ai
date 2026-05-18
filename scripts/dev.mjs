import { spawn } from 'node:child_process'

const isWindows = process.platform === 'win32'

function run(name, command, args, env = {}) {
  const child = spawn(command, args, {
    stdio: 'inherit',
    shell: isWindows,
    env: { ...process.env, ...env },
  })

  child.on('exit', (code) => {
    if (code && code !== 0) {
      console.error(`${name} exited with code ${code}`)
    }
  })

  return child
}

const backend = run('backend', 'python', ['-m', 'uvicorn', 'backend.main:app', '--reload', '--port', '8000'])
const frontend = run('frontend', 'npx', ['next', 'dev'], {
  NEUROBIOMARKER_API_URL: process.env.NEUROBIOMARKER_API_URL || 'http://127.0.0.1:8000',
})

function shutdown() {
  backend.kill()
  frontend.kill()
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
