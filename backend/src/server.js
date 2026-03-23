import 'dotenv/config'
import app from './app.js'
import { connectDatabase } from './config/db.js'

const host = process.env.HOST || '127.0.0.1'
const port = Number(process.env.PORT || 5050)

async function startServer() {
  await connectDatabase()

  const server = app.listen(port, host, () => {
    console.log(`Moody Mart API listening on http://${host}:${port}`)
  })

  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`Port ${port} is already in use on ${host}. Change PORT in backend/.env and try again.`)
      process.exit(1)
    }

    if (error.code === 'EACCES') {
      console.error(`Permission denied while binding ${host}:${port}. Try a different HOST/PORT in backend/.env.`)
      process.exit(1)
    }

    console.error('Failed to start server:', error.message)
    process.exit(1)
  })
}

startServer().catch((error) => {
  console.error('Failed to start server:', error.message)
  process.exit(1)
})
