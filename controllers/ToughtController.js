const Tought = require("../models/Toughs")
const User = require('../models/User')

const { Op } = require('sequelize')

module.exports = class ToughtController{
    static async  showToughts(req, res){

        let search = ''

        if(req.query.search){
            search = req.query.search
        }

        let order = "DESC"

        if(req.query.order === 'old'){
            order = "ASC"
        }else{
            order = "DESC"
        }

        const toughtsData = await Tought.findAll({include: User,
            where: {
                title: {[Op.like]: `%${search}%`},
            },
            order: [['createdAt', order]]
        })

        const toughts = toughtsData.map((result) => result.get({ plain: true })) 

        let toughtsQty = toughts.length
        if(toughtsQty === 0){
            toughtsQty = false
        }
        res.render("toughts/home", {toughts, search, toughtsQty})
    }

    static async dashboard(req, res){

        const userId = req.session.userid

        const user = await User.findOne({
            where: {
                id: userId
            },
            include: Tought, // include para trazer os pensamentos
            plain: true,
        })

        if(!user){
            req.flash('message','Usuário não encontrado')
            res.redirect('/login')
        }

        const toughts = user.Toughts.map((result) => result.dataValues) //manipula um array de objetos, pega cada valor e filtra pela informação que quer

            let emptyToughts = false

            if(toughts.length === 0){
                emptyToughts=true
            }


        res.render('toughts/dashboard', {toughts, emptyToughts})


    }

    static createTought(req, res){
        res.render('toughts/create')
    }

    static async createToughtSave(req, res){

        const validarId =  await User.findOne({where:{id: req.session.userid }})

        if(!validarId){
            res.redirect('auth/login')
            return
        }
        const tought = {
            title: req.body.title,
            UserId: req.session.userid
        }
      try {
              await Tought.create(tought)
        
            req.flash('messge', 'Pensamento criado com sucesso!')
            req.session.save(() =>{
                 res.redirect('/toughts/dashboard')
                
            })
    
      } catch (error) {
        console.log(error)
        
      }

    }


      static async removeTought(req, res){
        const id = req.body.id
        const Userid = req.session.userid

        try {
            await Tought.destroy({where: {id: id, UserId: Userid}})
            req.flash('message', 'Pensamento removido com sucesso!')

            req.session.save(() =>{
                res.redirect('/toughts/dashboard')
            })
        } catch (error) {
            
             req.flash('message', 'Erro ao remover o pensamentos!')
             return
        }
        

      }

      static async showedit(req, res){
       const id = req.params.id
       const tought = await Tought.findOne({where: {id:id}, raw: true})

       res.render('toughts/edit', { tought })

      }

      static async editTought(req, res){
        const title = req.body.title
        const id = req.body.id

            if(!title){
            req.flash('message', 'O titulo está vazio!')
            res.redirect('/toughts/dashboard')
            return
        }

        const tought ={
            id, 
            title
        }
          try {
            await Tought.update(tought, {where: {id: id}})
            req.flash('message', 'Pensamento atualizado com sucesso!')

            req.session.save(() =>{
                res.redirect('/toughts/dashboard')
            })
        } catch (error) {
            
             req.flash('message', 'Erro ao editar o pensamentos!')
             res.redirect('/toughts/dashboard')
             return
        }

      }
    

}