const User = require('../models/User')
const bcrypt = require('bcryptjs')


module.exports = class AutoController {

    static login(req, res) {
        res.render('auth/login')
    }

    static register(req, res) {
        res.render('auth/register')
    }

    static async registerPost (req, res){
        const {name, email, password, confirmpassword} = req.body

        if(password.length < 8){
            req.flash('message', 'A senha deve ter no mínimo 8 digitos')
            return
        }

        

        if(password != confirmpassword){
            console.log('entrou no if')
            //enviar mensagem pelo front pela flash mensage
            req.flash('message', 'As duas senhas precisam ser iguais')
            res.render('auth/register')
            
            return 
        }

        //check if user exists
        const checkIfUserExists = await User.findOne({where:{email:email}})
        if(checkIfUserExists){
            req.flash('message', 'E-mail já cadastrado')
            res.render('auth/register')
            
            return 

        }

        //create a password

        const salt = bcrypt.genSaltSync(10)
        const hashedPassword= bcrypt.hashSync(password,salt)
        const user = {
            name,
            email,
            password: hashedPassword
        }

       try {
        const createdUser= await User.create(user)
            //initialize session
            req.session.userid=createdUser.id

         req.flash('message', 'Cadastro realizado com sucesso!')
         req.session.save(() =>{
         res.redirect('/')
         })

        
       } catch (error) {
        console.log(error)
         req.flash('message', 'Houve um erro ao cadastrar no sistema, tente novamente')
        
       }

    }

    static logout(req, res) {
        req.session.destroy()
        res.redirect('/login')
    }

    static async loginPost(req, res){
        const {email, password} = req.body

        //find user
        const user = await User.findOne({where:{email:email}})
        if(!user){
        req.flash('message', 'Usuário não encontrado!')
        res.render('auth/login')
        return
        }

        //check if passwords match
        const passwordMatch = bcrypt.compareSync(password, user.password)
        if(!passwordMatch){
            req.flash('message', 'A senha está incorreta!')
        res.render('auth/login')
            return
        }

        req.session.userid=user.id

         req.flash('message', 'Login realizado com sucesso!')
         req.session.save(() =>{
         res.redirect('/')
         })
        

    }

}
