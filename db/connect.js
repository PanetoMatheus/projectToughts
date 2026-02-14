const { Sequelize } = require('sequelize')
const sequelize = new Sequelize('toughts','root', '', {
    host: 'localhost',
    dialect: 'mysql',
})

try{
    sequelize.authenticate()
    console.log|('Conectamos com sucesso!')
}catch(err){
    console.log("Não é possível conectar ao banco", err)
}

module.exports = sequelize