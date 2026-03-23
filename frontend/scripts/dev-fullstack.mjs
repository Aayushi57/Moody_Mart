import { spawn } from 'node:child_process'

const npmCommand = process.platform === 'win32' ? 'npm.cmd' : 'npm'

function run(args) {
  const child = spawn(npmCommand, args, {
    stdio: 'inherit',
    shell: false,
  })

  child.on('exit', (code) => {
    if (code && code !== 0) {
      process.exitCode = code
    }
  })

  return child
}

const processes = [
  run(['run', 'dev']),
  run(['--prefix', 'backend', 'run', 'dev']),
]

function shutdown(signal) {
  for (const processHandle of processes) {
    processHandle.kill(signal)
  }
}

process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))
