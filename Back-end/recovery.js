require('dotenv').config()
const {generate,digest} = require('./access')
const User = require('./models/Usermodel')
async function issue() {
  const email = process.argv[2]
  if (!email) throw Error('Provide the verified account email')
  await require('./db')()
  const code = generate()
  const result = await User.updateOne({email},{recoveryHash:digest(code), recoveryUntil:Date.now()+900000})
  if (!result.matchedCount) throw Error('Account unavailable')
  console.log('Private one-time code (15 minutes)',code)
}
issue().catch(e=>{ console.error(e.message); process.exitCode=1 }).finally(()=>require('mongoose').disconnect())
