'use strict'

var validator = require('validator');
const { ObjectId } = require('mongodb');
var userSchema = require('../models/user');
var projectSchema = require('../models/project');
var servicesSchema = require('../models/serviceForm');
var requestSchema = require('../models/request');
var bcrypt = require('bcryptjs');
const jwt = require ('jsonwebtoken');
require('dotenv').config();
const fs = require('fs');
const mailer = require('./mailer');



var usersController = {
      /**
     * Funcion name:  activateUser
     * Funcionalidad: Guarda un usuario comerciante en la base de datos
     * 
     */
    activateUser:  async (req, res) => {
        var params = req.body;
        if (params.userId) {
            //crear objeto
            let userUpdated= await userSchema.findOneAndUpdate({_id:ObjectId(params.userId)},{active: true});
            //guardar en base de datos con save
            if(userUpdated){
                return res.status(200).send({
                    status: 'ok',
                    data: userUpdated
                });
            }else{
                return res.status(500).send({
                    status: 'error',
                    message: 'Something went wrong updating'
                });
            }
          
        } else {

            return res.status(404).send({
                status: 'error',
                mesage: 'datos imcompletos'
            });
        }

    },

      /**
     * Funcion name:  newPass
     * Funcionalidad: Guarda un usuario comerciante en la base de datos
     * 
     */
    newPass:  async (req, res) => {
        var params = req.body;
        var cryptedPass = await bcrypt.hashSync(params.pass, 8);
        console.log(params);
        if (params.id) {
            //crear objeto
            let userUpdated= await userSchema.findOneAndUpdate({_id:ObjectId(params.id)},{pass: cryptedPass});
            //guardar en base de datos con save
            if(userUpdated){
                return res.status(200).send({
                    status: 'ok',
                    data: userUpdated
                });
            }else{
                return res.status(500).send({
                    status: 'error',
                    message: 'Something went wrong updating'
                });
            }
          
        } else {
            return res.status(404).send({
                status: 'error',
                mesage: 'datos imcompletos'
            });
        }

    },
      /**
     * Funcion name:  createManager
     * Funcionalidad: Guarda un usuario comerciante en la base de datos
     * 
     */
    createManager:  async (req, res) => {
        var params = req.body;
        var cryptedPass = await bcrypt.hashSync(params.pass, 8);
        try {
            var validate_mail = !validator.isEmpty(params.mail);
            var validate_pass = !validator.isEmpty(params.pass);
        } catch (err) {
            return res.status(404).send({
                status: 'error',
                mesage: 'Error en tipo de datos'
            });
        }

        if (validate_pass && validate_mail) {

            //crear objeto
            var user = new userSchema();
            user.pass = cryptedPass;
            user.mail = params.mail;
            user.name=params.name;
            user.active = true;
            user.manager = params.manager?true:false;
            user.superManager = params.superManager?true:false;
            //guardar en base de datos con save

            user.save(async (err, userStored) => {
                if (err || !userStored) {

                    return res.status(200).send({
                        status: 'error',
                        message: err
                    });
                } else {
                    return res.status(200).send({
                        status: 'Ok',
                        data: userStored
                    });
                }
            })

        } else {

            return res.status(404).send({
                status: 'error',
                mesage: 'datos imcompletos'
            });
        }

    },
      /**
     * Funcion name:  createUserFirstStep
     * Funcionalidad: Guarda un usuario comerciante en la base de datos
     * 
     */
    createUserFirstStep:  async (req, res) => {
        var params = req.body;
        var cryptedPass = await bcrypt.hashSync(params.pass, 8);
        //Crear RefCode
        //Crear Docs
        //Validar Requeridos
        
        //CrearUSuario
        try {
            var validate_mail = !validator.isEmpty(params.mail);
            var validate_pass = !validator.isEmpty(params.pass);
        } catch (err) {
            return res.status(404).send({
                status: 'error',
                mesage: 'Error en tipo de datos'
            });
        }

        if (validate_pass && validate_mail) {

            //crear objeto
            var user = new userSchema();
            user.pass = cryptedPass;
            user.mail = params.mail;
            user.active = false;
            user.manager = false;
            user.superManager = false;
            //guardar en base de datos con save

            user.save(async (err, userStored) => {
                if (err || !userStored) {

                    return res.status(200).send({
                        status: 'error',
                        message: err
                    });
                } else {
                    const mailForm=params;
                    mailForm.url=(process.env.APP_URL||'http://localhost:3000')+'/activate/'+userStored._id;
                    mailForm.mailState=0;
                    
                    mailer(params);
                    return res.status(200).send({
                        status: 'Ok',
                        data: userStored
                    });
                }
            })

        } else {

            return res.status(404).send({
                status: 'error',
                mesage: 'datos imcompletos'
            });
        }

    },
    /**
     * Funcion name:  createUserSecondStep
     * Funcionalidad: Guarda un usuario comerciante en la base de datos
     * 
     */
    createUserSecondStep:  async (req, res) => {
        var params = req.body;
        //Crear RefCode
        //Crear Docs
        //Validar Requeridos
        
        //CrearUSuario
        
        try {
            var validate_city = !validator.isEmpty(params.city);
            var validate_address = !validator.isEmpty(params.address);
            var validate_state = !validator.isEmpty(toString(params.state));
            var validate_phoneNumber = !validator.isEmpty(toString(params.phoneNumber));

        } catch (err) {
            return res.status(404).send({
                status: 'error',
                mesage: 'Error en tipo de datos'
            });
        }

        if ( validate_phoneNumber  && validate_city && validate_address && validate_state) {

            //crear objeto
            const filter = { _id: ObjectId(params._id)};
            // this option instructs the method to create a document if no documents match the filter
            const options = { upsert: true };
            // create a document that sets the plot of the movie
            const updateDoc = {
              $set: {
                name: params.name?params.name:'',
                companyName:params.companyName?params.companyName:'',
                phoneNumber: params.phoneNumber,
                city: params.city,
                address: params.address,
                state: params.state,
                id:params._id
              },
            };


            let updateUser=await userSchema.findOneAndUpdate(filter,updateDoc,options);
            if(!updateUser){
                return res.status(500).send({
                    status: 'error',
                    message: err
                });
            } else {

                return res.status(200).send({
                    status: 'ok',
                    data: updateUser
                });
            }

        } else {

            return res.status(404).send({
                status: 'error',
                mesage: 'datos imcompletos'
            });
        }

    },
     /**
     * Funcion name:  updateUser
     * Funcionalidad: Guarda un usuario comerciante en la base de datos
     * 
     */
    updateUser:  async (req, res) => {
        var params = req.body;
        try {
            var validate_name = !validator.isEmpty(params.name);
            var validate_city = !validator.isEmpty(params.city);
            var validate_address = !validator.isEmpty(params.address);
            var validate_state = !validator.isEmpty(toString(params.state));
            var validate_phoneNumber = !validator.isEmpty(toString(params.phone));
            var validate_mail = !validator.isEmpty(toString(params.mail));

        } catch (err) {
            return res.status(404).send({
                status: 'error',
                mesage: 'Error en tipo de datos'
            });
        }

        if (validate_name  && validate_phoneNumber  && validate_city && validate_address && validate_state) {

            //crear objeto
            const filter = { _id: ObjectId(params.id)};
            // this option instructs the method to create a document if no documents match the filter
            const options = { upsert: true };
            // create a document that sets the plot of the movie
          

            let actualUser= await userSchema.findOne({id:params.id});
            var logs=actualUser.log?[...actualUser.log]:[];
            if(params.name!==actualUser.name)logs.push({date:new Date(),data:'Changes in variable Name, from: '+actualUser.name+', to: '+params.name, user:params.name})
            if(params.phone!==actualUser.phoneNumber)logs.push({date:new Date(),data:'Changes in variable Phone Number, from: '+actualUser.phoneNumber+', to: '+params.phone, user:params.name})
            if(params.city!==actualUser.city)logs.push({date:new Date(),data:'Changes in variable City, from: '+actualUser.city+', to: '+params.city, user:params.name})
            if(params.address!==actualUser.address)logs.push({date:new Date(),data:'Changes in variable Address, from: '+actualUser.address+', to: '+params.address, user:params.name})
            if(params.state!==actualUser.state)logs.push({date:new Date(),data:'Changes in variable State, from: '+actualUser.state+', to: '+params.state, user:params.name})
            if(params.companyName!==actualUser.companyName)logs.push({date:new Date(),data:'Changes in variable Company name, from: '+actualUser.companyName+', to: '+params.companyName, user:params.name})
            const updateDoc = {
                $set: {
                  name: params.name,
                  phoneNumber: params.phone,
                  city: params.city,
                  address: params.address,
                  state: params.state,
                  companyName:params.companyName,
                  log:logs
                },
              };
            let updateUser=await userSchema.findOneAndUpdate(filter,updateDoc,options)
            if(!updateUser){
                return res.status(500).send({
                    status: 'error',
                    message: err
                });
            } else {
                return res.status(200).send({
                    status: 'ok',
                    data: updateUser
                });
            }

        } else {

            return res.status(404).send({
                status: 'error',
                mesage: 'datos imcompletos'
            });
        }

    },
     /**
     * Funcion name:  updateUserManager
     * Funcionalidad: Guarda un usuario comerciante en la base de datos
     * 
     */
    updateUserManager:  async (req, res) => {
        var params = req.body;
        var cryptedPass = await bcrypt.hashSync(params.pass, 8);
        console.log(params)
        try {
            var validate_name = !validator.isEmpty(params.name);
            var validate_mail = !validator.isEmpty(toString(params.mail));
            var validate_pass = !validator.isEmpty(toString(params.pass));

        } catch (err) {
            return res.status(404).send({
                status: 'error',
                mesage: 'Error en tipo de datos'
            });
        }

        if (validate_name  && validate_mail  && validate_pass ) {
            userSchema.findById({_id:ObjectId(params.id)},(err, userUpdate) => {
                userUpdate.name = params.name;
                userUpdate.pass= cryptedPass;
                userUpdate.mail= params.mail;
                userUpdate.save((err, userUpdated) => {
                    if (err || !userUpdated) {
                        return res.status(500).send({
                            status: 'error',
                            message: err
                        });
                    }else{
                        return res.status(200).send({
                            status: 'ok',
                            data: userUpdated
                        });
                    }
                });
            })

        } else {

            return res.status(404).send({
                status: 'error',
                mesage: 'datos imcompletos'
            });
        }

    },
    /**
     * Funcion name:  createProject
     * Funcionalidad: Guarda un proyecto comerciante en la base de datos
     * 
     */
    createProject:  async (req, res) => {
        var params = req.body;
        try {
            var validate_name = !validator.isEmpty(params.name);
            var validate_user = !validator.isEmpty(params.user);
            var validate_address = !validator.isEmpty(params.address);
            var validate_type = !validator.isEmpty(params.type);
            var validate_access = !validator.isEmpty(params.access);
    
        } catch (err) {
            return res.status(404).send({
                status: 'error',
                mesage: 'Error en tipo de datos' + err
            });
        }
        
        if ( validate_name  && validate_access && validate_address && validate_type && validate_user) {
        
            //crear objeto
        
            
            //guardar en base de datos con save
            userSchema.findOne(
                {_id:params.user}, 
                async (err, userUpdated) =>{
                    if(err){
                        return res.status(500).send({
                            status: 'error',
                            message: 'el articulo no se ha actualizado' + err
                        });
                    }
                    if(!userUpdated){
                        return res.status(404).send({
                            status: 'error',
                            message: 'el proveedor no existe'
                        });
                    }else{
                        var project = new projectSchema();
                        project.name = params.name;
                        project.date = new Date();
                        project.address = params.address;
                        project.contact = params.contact;
                        project.contact_number = params.contact_number;
                        project.type= params.type;
                        project.access = params.access;
                        project.note = params.note;
                        project.userId = userUpdated._id;
                        project.deleted = false;
                        project.save(async (err, projectStored) => {
                            if (err || !projectStored) {
                                return res.status(500).send({
                                    status: 'error',
                                    message: err
                                });
                            }else{

                                console.log(projectStored);
                                const id=projectStored._id;
                                const strId=id.toString();
                                let updateProjec= await projectSchema.findOneAndUpdate({_id:ObjectId(strId)},{id:strId});
                                console.log(updateProjec);

                                return res.status(200).send({
                                    status: 'OK',
                                    message: 'el proyecto se ha creado',
                                    data: projectStored
                                }); 
                            }
                        })
                    }
                }
            );
        } else {
    
            return res.status(404).send({
                status: 'error',
                mesage: 'datos imcompletos'
            });
        }

    },
     /**
     * Funcion name:  upDateProject
     * Funcionalidad: actualiza un proyecto comerciante en la base de datos
     * 
     */
    upDateProject:  async (req, res) => {
        var params = req.body;
        //guardar imagenes
        try {
            var validate_name = !validator.isEmpty(params.name);
            var validate_address = !validator.isEmpty(params.address);
            var validate_type = !validator.isEmpty(params.type);
            var validate_access = !validator.isEmpty(params.access);
    
        } catch (err) {
            return res.status(404).send({
                status: 'error',
                mesage: 'Error en tipo de datos' + err
            });
        }
        let actualProject= await projectSchema.findOne({id:params.id});
        if ( validate_name  && validate_access && validate_address && validate_type) {
            projectSchema.findById({_id:ObjectId(params.id)},(err, updateProject) => {

                var logs=actualProject.log?[...actualProject.log]:[];
                

                if(params.name!==actualProject.name)logs.push({date:new Date(),data:'Changes in variable Name, from: '+actualProject.name+', to: '+params.name, user:params.userChange});
                if(params.contact!==actualProject.contact)logs.push({date:new Date(),data:'Changes in variable Contact, from: '+actualProject.contact+', to: '+params.contact, user:params.userChange});
                if(params.city!==actualProject.contact_number)logs.push({date:new Date(),data:'Changes in variable Contact Number, from: '+actualProject.contact_number+', to: '+params.contact_number, user:params.userChange});
                if(params.access!==actualProject.access)logs.push({date:new Date(),data:'Changes in variable Address, from: '+actualProject.access+', to: '+params.access, user:params.userChange});
                if(params.type!==actualProject.type)logs.push({date:new Date(),data:'Changes in variable Type, from: '+actualProject.type+', to: '+params.type, user:params.userChange});
                if(params.note!==actualProject.note)logs.push({date:new Date(),data:'Changes in variable Note, from: '+actualProject.note+', to: '+params.note, user:params.userChange});
                if(params.address!==actualProject.address)logs.push({date:new Date(),data:'Changes in variable Address, from: '+actualProject.address+', to: '+params.address, user:params.userChange});

                updateProject.name = params.name;
                updateProject.address = params.address;
                updateProject.contact = params.contact;
                updateProject.contact_number = params.contact_number;
                updateProject.type= params.type;
                updateProject.access = params.access;
                updateProject.note = params.note;
                updateProject.log=logs;
                updateProject.save((err, projectStored) => {
                    if (err || !projectStored) {
                        return res.status(500).send({
                            status: 'error',
                            message: err
                        });
                    } 
                    return res.status(200).send({
                        status: 'OK',
                        message: 'el proyecto se ha actualizado',
                        data: projectStored
                    }); 
                });
            })
        } else {
            return res.status(404).send({
                status: 'error',
                mesage: 'datos imcompletos' + err
            });
        }

    },
    /**
     * Funcion name:  upDateProjectDelete
     * Funcionalidad: actualiza un proyecto comerciante en la base de datos
     * 
     */
    upDateProjectDelete:  async (req, res) => {
        var params = req.body;
        //guardar imagenes
        try {
            var validate_id = !validator.isEmpty(params.id);
    
        } catch (err) {
            return res.status(404).send({
                status: 'error',
                mesage: 'Error en tipo de datos' + err
            });
        }
        if ( validate_id ) {
            projectSchema.findById({_id:ObjectId(params.id)},(err, updateProject) => {
                updateProject.deleted = true;
                updateProject.save((err, projectStored) => {
                    if (err || !projectStored) {
                        return res.status(500).send({
                            status: 'error',
                            message: err
                        });
                    } 
                    return res.status(200).send({
                        status: 'OK',
                        message: 'el proyecto se ha actualizado',
                        data: projectStored
                    }); 
                });
            })
        } else {
            return res.status(404).send({
                status: 'error',
                mesage: 'datos imcompletos' + err
            });
        }

    },
     /**
     * Funcion name:  createReview
     * Funcionalidad: Guarda una reseña en la base de datos
     * 
     */
    createReview:  async (req, res) => {
        var params = req.body;
        console.log(params);
        //guardar imagenes
        try {
            var validate_reviewer = !validator.isEmpty(params.reviewer);
            var validate_reviewed = !validator.isEmpty(params.reviewed);
            var validate_rate = !validator.isEmpty(toString(params.rate));
            var validate_comment = !validator.isEmpty(params.comment);
    
        } catch (err) {
            return res.status(404).send({
                status: 'error',
                mesage: 'Error en tipo de datos' + err
            });
        }
        
        if ( validate_comment && validate_rate && validate_reviewed && validate_reviewer ) {
        
            //crear objeto
            var esaReview = new esaReviewSchema();
            esaReview.rate = params.rate;
            esaReview.reviewer = params.reviewer;
            esaReview.reviewed = params.reviewed;
            esaReview.comment = params.comment;
            esaReview.date = Date.now();
            
            //guardar en base de datos con save
            userSchema.findOne(
                {_id:params.reviewer}, 
                (err, userUpdated) =>{
                    if(err){
                        return res.status(500).send({
                            status: 'error',
                            message: 'el articulo no se ha actualizado' + err
                        });
                    }
                    if(!userUpdated){
                        return res.status(404).send({
                            status: 'error',
                            message: 'el proveedor no existe'
                        });
                    }else{
                        esaReview.save((err, esaReviewSaved) => {
                            if (err || !esaReviewSaved) {
                                return res.status(500).send({
                                    status: 'error',
                                    message: err
                                });
                            } 
                            return res.status(200).send({
                                status: 'ok',
                                message: 'se ha creado la reseña',
                                data: esaReviewSaved
                            }); 
                        })
                    }
                }
            );
        } else {
    
            return res.status(404).send({
                status: 'error',
                mesage: 'datos imcompletos'
            });
        }

    },

     /**
     * Funcion name:  getReviewsUser
     * Funcionalidad: trae las reseñas de un usuario de la base de datos
     * 
     */
    getReviewsUser: (req, res) => {
        var params = req.params;
        try {
            var validate_id = !validator.isEmpty(params.id);
        } catch (err) {
            return res.status(404).send({
                status: 'error',
                mesage: 'Datos imcompletos' + err
            });
        }

        if (validate_id) {
            //verificar que exista
            esaReviewSchema.aggregate([
                    { $match: 
                        {
                            reviewed: params.id
                        }
                    },
                    { $lookup:
                        {
                          from: 'esausers',
                          localField: 'reviewer',
                          foreignField: 'id',
                          as: 'reviewer'
                        }
                      },
                      {
                        $project: {
                          reviewer:{
                            fullName:1
                          },
                          date:1,
                          comment:1,
                          rate:1
                        },
                      },
                      { $sort : { date : -1 } }
                ],
                (err, response) => {
                    if (err && !response) {
                        return res.status(404).send({
                            status: 'error',
                            mesage: 'El usuario no ha sido encontrado' + err
                        });
                    } else {
                        return res.status(200).send({
                            status: 'Ok',
                            data: response
                        });
                    }

                }
            )
        } else {
            return res.status(404).send({
                status: 'error',
                mesage: 'Datos incompletos'
            });
        }
    },
    /**
     * Funcion name:  login
     * Funcionalidad: logind e barberos
     * 
     */
    login: (req, res) => {
        var params = req.body;
        var userMail = params.mail.toLowerCase();
        var pass = params.pass;
        try {
            var validate_userMail = !validator.isEmpty(params.mail);
            var validate_pass = !validator.isEmpty(params.pass);

        } catch (err) {
            return res.status(400).send({
                status: 'error',
                mesage: 'datos imcompletos'
            });
        }

        if (validate_userMail && validate_pass) {
            userSchema.findOne({ 'mail': userMail}).exec((err, user) => {
                if (err && !user) {
                    return res.status(404).send({
                        status: 'error',
                        mesage: 'El usuario no ha sido encontrado'
                    });
                } else {
                    console.log(user);
                    if(!user.active){
                        return res.status(200).send({
                            status: 'error',
                            message: 'Cuenta no activa',
                        });
                    }else{

                        if(bcrypt.compareSync(params.pass, user.pass)){
                            var id = user._id;
                            let token = jwt.sign({id}, process.env.JWT_SECRET,{
                                expiresIn:  process.env.JWT_EXPIRES_IN
                            });
                            var cookieOptions = {
                                expires: new Date(
                                    Date.now() + process.env.JWT_COOKIE_EXPIRES * 24 * 60 * 60 * 1000
                                ),
                                httpOnly:true
                            };
        
                            return res.status(200).send({
                                status: 'Ok',
                                data: user,
                                token: token,
                                expire: cookieOptions.expires 
                            });
                        }else{
                            return res.status(401).send({
                                status: 'error',
                                message: 'contraseña incorrecta',
                            });
                        }
                    }
                }
            });
            
        } else {
            return res.status(400).send({
                status: 'error',
                mesage: 'Formulario mal digilenciado'
            });
        }
    },
     /**
     * Funcion name:  recovery
     * Funcionalidad: recovery de password
     * 
     */
    recovery: (req, res) => {
        var params = req.body;
        var userMail = params.mail.toLowerCase();
        try {
            var validate_userMail = !validator.isEmpty(params.mail);

        } catch (err) {
            return res.status(400).send({
                status: 'error',
                mesage: 'datos imcompletos'
            });
        }

        if (validate_userMail) {
            userSchema.findOne({ 'mail': userMail}).exec((err, user) => {
                if (err && !user) {
                    return res.status(404).send({
                        status: 'error',
                        mesage: 'El usuario no ha sido encontrado'
                    });
                } else {
                    if(!user.active){
                        return res.status(404).send({
                            status: 'error',
                            message: 'Cuenta no activa',
                        });
                    }else{
                        const mailForm=params;
                        mailForm.user=user;
                        mailForm.url=(process.env.APP_URL||'http://localhost:3000')+'/recover/'+user._id
                        mailForm.mailState=9;
                        
                        mailer(params);

                        return res.status(200).send({
                            status: 'Ok',
                            data: user 
                        });
                    }
                }
            });
            
        } else {
            return res.status(400).send({
                status: 'error',
                mesage: 'Formulario mal digilenciado'
            });
        }
    },
    /**
     * Funcion name:  auth
     * Funcionalidad: permite iniciar sesion y crea un token
     * 
     */
     auth:  async (req, res) => {
        var token = req.headers["x-acces-token"];
        if (!token) {
            return res.status(404).send({
                status: 'error',
                message: 'PorFavor inicia sesion'
            });
        } else {
           jwt.verify(token, process.env.JWT_SECRET, (err, decoded)=>{
               if(err){
                    return res.status(404).send({
                        status: 'error',
                        message: err
                    });
               }else{
                    return res.status(200).send({
                        status: 'Ok',
                        message: 'usuario autenticado',
                        data: decoded
                    });
               }
           })
        }
    },
    /**
     * Funcion name:  getUser
     * Funcionalidad: trae un usuario de la base de datos
     * 
     */
    getUser: (req, res) => {
        var params = req.params;
        try {
            var validate_id = !validator.isEmpty(params.id);
        } catch (err) {
            return res.status(404).send({
                status: 'error',
                mesage: 'Datos imcompletos'
            });
        }

        if (validate_id) {
            //verificar que exista
            userSchema.findById(params.id, (err, user) => {
                if (err && !user) {
                    return res.status(404).send({
                        status: 'error',
                        mesage: 'El usuario no ha sido encontrado'
                    });
                } else {
                    return res.status(200).send({
                        status: 'Ok',
                        data: user
                    });
                }
            });
        } else {
            return res.status(404).send({
                status: 'error',
                mesage: 'Datos incompletos'
            });
        }
    },
     /**
     * Funcion name:  deleteUser
     * Funcionalidad: trae un usuario de la base de datos
     * 
     */
     deleteUser: async (req, res) => {
        var params = req.params;
        try {
            var validate_id = !validator.isEmpty(params.id);
        } catch (err) {
            return res.status(404).send({
                status: 'error',
                mesage: 'Datos imcompletos'
            });
        }

        if (validate_id) {
            //verificar que exista
            const deleteRequest = await requestSchema.deleteMany({userId: params.id});
            const deleteService = await servicesSchema.deleteMany({userId: params.id});
            const deleteProjects = await projectSchema.deleteMany({userId: params.id});
            console.log(deleteProjects);
            console.log(deleteService);
            console.log(deleteRequest);

            await userSchema.deleteOne({ _id : ObjectId(params.id) }, (err, user) => {
                if (err && !user) {
                    return res.status(404).send({
                        status: 'error',
                        mesage: 'El usuario no ha sido encontrado'
                    });
                } else {
                    return res.status(200).send({
                        status: 'Ok',
                        data: user
                    });
                }
            });
        } else {
            return res.status(404).send({
                status: 'error',
                mesage: 'Datos incompletos'
            });
        }
    },
    /**
     * Funcion name:  getProjectsById
     * Funcionalidad: trae productos de un usuario de la base de datos
     * 
     */
    getProjectsById: (req, res) => {
        var params = req.params;
        console.log(params)
        try {
            var validate_id = !validator.isEmpty(params.id);
        } catch (err) {
            return res.status(404).send({
                status: 'error',
                mesage: 'Datos imcompletos' + err
            });
        }

        if (validate_id) {
            //verificar que exista
            userSchema.aggregate([
                {
                    $match: {
                        _id:ObjectId(params.id)
                    }
                },
                {
                    $project: {
                        _id: {
                            $toString: "$_id"
                        }
                    }
                },
                {
                    $lookup: {
                    from: "projects",
                    localField: "_id",
                    foreignField: "userId",
                    as: "projectstList",
                    pipeline:[
                        {
                            $match:{deleted:false}
                        }
                    ]
                    }
                }
                ],
                (err, response) => {
                    if (err && !response) {
                        return res.status(404).send({
                            status: 'error',
                            mesage: 'El usuario no ha sido encontrado' + err
                        });
                    } else {
                        return res.status(200).send({
                            status: 'Ok',
                            data: response
                        });
                    }

                }
            )
        } else {
            return res.status(404).send({
                status: 'error',
                mesage: 'Datos incompletos'
            });
        }
    },
    /**
     * Funcion name:  getUserTopProducts
     * Funcionalidad: trae productos de un usuario de la base de datos
     * 
     */
    getUserTopProducts: (req, res) => {
        var params = req.body;
        try {
            var validate_id = !validator.isEmpty(params.id);
        } catch (err) {
            return res.status(404).send({
                status: 'error',
                mesage: 'Datos imcompletos' + err
            });
        }

        if (validate_id) {
            //verificar que exista
            //Agregar match de mas vendidos
            userSchema.aggregate([
                    { $match: 
                        {
                            id: params.id
                        }
                    },
                    { $lookup:
                        {
                        from: 'products',
                        localField: 'id',
                        foreignField: 'provider',
                        as: 'products'
                        }
                    },
                    {
                        $limit:4
                    }
                ],
                (err, response) => {
                    if (err && !response) {
                        return res.status(404).send({
                            status: 'error',
                            mesage: 'El usuario no ha sido encontrado' + err
                        });
                    } else {
                        return res.status(200).send({
                            status: 'Ok',
                            data: response
                        });
                    }

                }
            )
        } else {
            return res.status(404).send({
                status: 'error',
                mesage: 'Datos incompletos'
            });
        }
    },
     /**
     * Funcion name:  gerProjectById
     * Funcionalidad: trae un producto de la base de datos por id
     * 
     */
    getProjectById: (req, res) => {
        var params = req.params;
        try {
            var validate_id = !validator.isEmpty(params.id);
        } catch (err) {
            return res.status(404).send({
                status: 'error',
                mesage: 'Datos imcompletos'
            });
        }

        if (validate_id) {
            //verificar que exista
            projectSchema.findById(params.id, (err, product) => {
                if (err && !product) {
                    return res.status(404).send({
                        status: 'error',
                        mesage: 'El producto no ha sido encontrado'
                    });
                } else {
                    return res.status(200).send({
                        status: 'Ok',
                        data: product
                    });
                }
            });
        } else {
            return res.status(404).send({
                status: 'error',
                mesage: 'Datos incompletos'
            });
        }
    },
    /**
     * Funcion name:  getProviders
     * Funcionalidad: trae un usuario de la base de datos
     * 
     */
    getProviders: (req, res) => {
        //verificar que exista
        userSchema.aggregate([
            { 
                $match: 
                    {
                        bussiness: true,
                        estado:true
                    }
                }
            ],
            (err, providers) => {
            if (err && !providers) {
                return res.status(404).send({
                    status: 'error',
                    mesage: 'El usuario no ha sido encontrado'
                });
            } else {
                return res.status(200).send({
                    status: 'Ok',
                    data: providers
                });
            }
        });
    },
    /**
     * Funcion name:  getFeaturedProviders
     * Funcionalidad: trae un usuario de la base de datos
     * 
     */
    getFeaturedProviders: (req, res) => {
        userSchema.aggregate([
                { 
                    $match:{
                        bussiness: true,
                        estado:true
                    }
                },
                { 
                    $lookup:{
                        from: 'products',
                        localField: 'id',
                        foreignField: 'provider',
                        as: 'products'
                    }
                },
                {
                    $project: {
                        productsArray:{
                            $slice: ["$products.gallery", 3]
                        },
                        bussinessName:1,
                        bussinessImage:1,
                        bussinessCategory:1,
                        bussinessLocation:1,
                        bussinessImage:1,
                        id:1
                    },
                },
                {
                    $limit:6
                }
            ],
            (err, providers) => {
                if (err && !providers) {
                    return res.status(404).send({
                        status: 'error',
                        mesage: 'El usuario no ha sido encontrado'
                    });
                } else {
                    return res.status(200).send({
                        status: 'Ok',
                        data: providers
                    });
                }
            }
        );
    },
     /**
     * Funcion name:  getStoreProviders
     * Funcionalidad: trae proveedores de la base de datos
     * 
     */
    getStoreProviders: (req, res) => {
        userSchema.aggregate([
                { 
                    $match:{
                        bussiness: true,
                        estado:true
                    }
                },
                { 
                    $lookup:{
                        from: 'products',
                        localField: 'id',
                        foreignField: 'provider',
                        as: 'products'
                    }
                },
                {
                    $project: {
                        productsArray:{
                            $slice: ["$products.gallery", 3]
                        },
                        bussinessName:1,
                        bussinessImage:1,
                        bussinessCategory:1,
                        bussinessLocation:1,
                        bussinessImage:1,
                        id:1
                    },
                },
            ],
            (err, providers) => {
                if (err && !providers) {
                    return res.status(404).send({
                        status: 'error',
                        mesage: 'El usuario no ha sido encontrado'
                    });
                } else {
                    return res.status(200).send({
                        status: 'Ok',
                        data: providers
                    });
                }
            }
        );
    },

      /**
     * Funcion name:  getSelectorProviders
     * Funcionalidad: trae la lista de proveedores
     * 
     */
    getSelectorProviders: (req, res) => {
        userSchema.aggregate([
                { 
                    $match:{
                        bussiness: true,
                        estado:true
                    }
                },
                {
                    $project: {
                        label: "$bussinessName",
                        id:1
                    }
                }
            ],
            (err, providers) => {
                if (err && !providers) {
                    return res.status(404).send({
                        status: 'error',
                        mesage: 'El usuario no ha sido encontrado'
                    });
                } else {
                    return res.status(200).send({
                        status: 'Ok',
                        data: providers
                    });
                }
            }
        );
    },
};
module.exports = usersController;