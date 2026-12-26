const test = require('node:test')
const assert = require('node:assert/strict')
const mongoose = require('mongoose')
const { MongoMemoryServer } = require('mongodb-memory-server-core')
const app = require('./app')

test('account, maintenance lifecycle and recovery on isolated MongoDB', async t => {
  const db = await MongoMemoryServer.create({binary:{version:'7.0.14'}})
  t.after(async () => {
    await mongoose.disconnect()
    await db.stop()
  })
  await mongoose.connect(db.getUri())
  const server = app.listen(0, '127.0.0.1')
  await require('node:events').once(server,'listening')
  t.after(() => server.close())
  const base = 'http://127.0.0.1:' + server.address().port + '/api'
  let token
  async function call(path, expected = 200, data, method = data ? 'POST' : 'GET') {
    const response = await fetch(base + path, {
      method, headers: {'Content-Type':'application/json', authorization:'Bearer '+token},
      body: JSON.stringify(data)
    })
    assert.equal(response.status, expected, method+' '+path+' returned '+response.status)
    return response.json()
  }
  const email = 'operator@example.invalid'
  const account = {email, username:'Operator', password:require('./access').generate()+'A!2'}
  await call('/maintenance',401)
  token = (await call('/users',201,account)).token
  await call('/teams')
  await call('/users',409,account)
  token = (await call('/login',200,account)).token
  const team = await call('/teams',201,{team_name:'Service',team_members:['Lee'],company_location:'Plant'})
  await call('/teams/'+team._id)
  await call('/workcenters')
  const asset = {equipmentName:'Pump',employee:'Lee',department:'Plant',serialNumber:'P1',
    technician:'Lee',equipmentCategory:'Mechanical',company:'Plant',responsible:'Lee'}
  await call('/equipment/bulk',201,[asset])
  assert.equal((await call('/equipment'))[0].serialNumber,'P1')
  await call('/maintenance/bad-id',400)
  await call('/teams?search=%5B')
  const center = await require('./models/WorkCenter').create({work_center:'Plant A'})
  await call('/workcenters/'+center._id)
  await call('/maintenance',400,{})
  const request = await call('/maintenance',201,{
    name:'Operator',subject:'Inspect bearings',maintenanceFor:'equipment',
    type:'preventive',team:'Service',scheduledDate:new Date(),priority:3
  })
  assert.equal((await call('/maintenance?search=Inspect')).length,1)
  assert.equal((await call('/maintenance?search=missing')).length,0)
  const id = '/'+request._id
  await call('/maintenance'+id,400,{status:'invalid'},'PATCH')
  await call('/maintenance'+id,200,{status:'in_progress'},'PATCH')
  assert.equal((await call('/maintenance/dashboard')).stats.activeCount,1)
  await call('/requests'+id,200,{team:'Service',technician:'Lee'},'PATCH')
  assert.equal((await call('/requests'+id)).technician,'Lee')
  await call('/reset-password',400,account)
  const code = require('./access').generate()
  await require('./models/Usermodel').updateOne({email},{recoveryHash:require('./access').digest(code),recoveryUntil:Date.now()+60000})
  await call('/reset-password',200,{...account,code})
  await call('/reset-password',404,{...account,code})
  await call('/maintenance',401)
})
