'use strict'

const nodemailer = require('nodemailer');
var userSchema = require('../models/user');
var projectSchema = require('../models/project');
var ServiceFormSchema = require('../models/serviceForm');
var RequestSchema = require('../models/request');
const path = require('path');
const { ObjectId } = require('mongodb');
//var smtpTransport = require('nodemailer-smtp-transport');
const fromName = process.env.APP_FROM_NAME || 'Service Manager';
const fromEmail = process.env.SMTP_USER;
const managerEmail = process.env.MANAGER_EMAIL;
const appUrl = process.env.APP_URL || 'http://localhost:3000';
const companyName = process.env.APP_COMPANY_NAME || 'CRM Service Manager';
const companyPhone = process.env.APP_PHONE || '';
const companyAddress = process.env.APP_ADDRESS || '';
const emailFooter =
    'Best regards,<br><br>' +
    `${companyName}<br>` +
    (companyPhone ? `${companyPhone}<br>` : '') +
    (companyAddress ? `${companyAddress}<br>` : '') +
    `<a href="${appUrl}">${appUrl}</a>`;

module.exports = async (formulario) => {
    var transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT, 10),
        secure: true,
        auth: {
            user: fromEmail,
            pass: process.env.SMTP_PASS,
        }
    });
    switch (formulario.mailState) {
        case 0:{

            const mail = {
                from: `${fromName} <${fromEmail}>`,
                to: formulario.mail, // Cambia esta parte por el destinatario
                subject: `Welcome to ${companyName}!`,
                html: 'Hello,<br><br>'+
                `${companyName} would like to thank you for using the service manager. This tool will be at your disposal `+
                '24/7 so that you can communicate directly with us, schedule a new inspection, check the status of your '+
                'current services and have a history of all the work done.<br><br>'+
                'The service manager is very intuitive, but if you have any questions, you can access our tutorials on the '+
                'Service Manager by clicking how to or giving us a call and one of our agents will be happy to help.<br><br>'+
                'To confirm your user and begin using the service manager please click on the following link:  <a href="'+formulario.url+'"> Activate </a><br><br>'+
                emailFooter,
            };
            transporter.sendMail(mail, function (err, info) {
                if (err){
                    console.log(err);
                }else{
                    console.log(info);
                }
            });
        }
        break;
        case 1:{
            const project=await projectSchema.findOne({id:formulario.projectId});
            const user=await userSchema.findOne({id:formulario.userId});
            if(user.managerId){
                
            }
         
            const mail = {
                from: `${fromName} <${fromEmail}>`,
                to: managerEmail, // Cambia esta parte por el destinatario
                subject: 'We have received a new service for the project '+project.name,
                html: 'Hello Manager!<br><br>'+
                'We have received a new request. Please contact the client and send him the registration link or register a user for him: '+
                '<a href="${appUrl}/register">Register user</a><br><br>'+
                'Full Name:'+user.name+'<br>'+
                'Email:'+user.mail+'<br>'+
                'Phone Number:'+user.phone+'<br>'+
                'Project:'+project.name+'<br>'+
                'Date & Time Requested:'+formulario.creationDate.toLocaleString("en-US", {timeZone: "America/Los_Angeles"})+' Pacific-Time-Zone<br>'
            }
            transporter.sendMail(mail, function (err, info) {
                if (err){
                    console.log(err);
                }else{
                    console.log(info);
                }
            });
        }
        break;
        case 2:{
            await ServiceFormSchema.aggregate([
                {
                    $match: {
                        _id:ObjectId(formulario.id),
                    }
                },
                {
                    $lookup:{
                        from: 'users',
                        localField: 'userId',
                        foreignField: 'id',
                        as: 'userData'
                    }
                },
            ], async (err, property) => {
                const user=await userSchema.findOne({id:property[0].userId});
                const project=await projectSchema.findOne({id:property[0].projectId});
                const mail = {
                    from: `${fromName} <${fromEmail}>`,
                    to: user.mail, // Cambia esta parte por el destinatario
                    subject: 'There is an update in your service',
                    html: 'Hello <strong>'+ user.name +'</strong>,<br><br>'+

                    'This is a notification email to let you know your project '+project.name+' is now on status: '+ property[0].status+'. '+
                    'If you wish to check on the progress of your project, check the pictures that are being updated or provide comments we invite you to visit our service manager.<br><br>'+
                    'If you have any questions or requests, you can always reply back to this email or call us during business hours on our phone below..<br><br>'+

                    emailFooter,
                }
                transporter.sendMail(mail, function (err, info) {
                    if (err){
                        console.log(err);
                    }else{
                        console.log(info);
                    }
                });
            })
        }
        
        break;
        case 3:{
            const user=await userSchema.findOne({id:formulario.userId});
            const project=await projectSchema.findOne({id:formulario.projectId});
            const mail = {
                from: `${fromName} <${fromEmail}>`,
                to: `${fromName} <${fromEmail}>`,// Cambia esta parte por el destinatario
                subject: 'We have received a new request for the project '+project.name,
                html: 'Please process the following request<br><br><br><br>'+
                'Client: '+user.name+'<br>'+
                'Project: '+project.name+'<br>'+
                'Date & Time Requested: '+formulario.creationDate.toLocaleString("en-US", {timeZone: "America/Los_Angeles"})+' Pacific-Time-Zone<br>'+
                '<a href="${appUrl}/manager">Manager</a>'
            }
            transporter.sendMail(mail, function (err, info) {
                if (err){
                    console.log(err);
                }else{
                    console.log(info);
                }
            });
        }
            
        break;
        case 4:{
            await ServiceFormSchema.aggregate([
                {
                    $match: {
                        _id:ObjectId(formulario.id),
                    }
                },
                {
                    $lookup:{
                        from: 'users',
                        localField: 'userId',
                        foreignField: 'id',
                        as: 'userData'
                    }
                },
            ], async (err, property) => {
                const user=await userSchema.findOne({id:property[0].userId});
                const project=await projectSchema.findOne({id:property[0].projectId});
                const mail = {
                    from: `${fromName} <${fromEmail}>`,
                    to: property[0].userData[0].mail,// Cambia esta parte por el destinatario
                    subject: `${companyName} has finalized service for `+project.name,
                    html: 'Hello <strong>'+ user.name +'</strong>,<br><br>'+
                    'We have concluded our work on '+property[0].finishedDate.toLocaleString("en-US", {timeZone: "America/Los_Angeles"})+' Pacific-Time-Zone. Once again, we appreciate the vote of confidence in having us conduct this work for '+project.name+
                    '. Please see the attached invoice and picture report. This information will be stored as a history on our service manager if you ever need to access this information in the future.<br>'+
                    'If you have any questions or requests please don’t hesitate to reply back to this email or call us during business hours.<br><br>'+

                    emailFooter,
                    
                    attachments:[
                        {
                            filename: 'Invoice.pdf', // <= Here: made sure file name match
                            path: path.join(__dirname, '../uploads/invoices/'+formulario.invoiceUrl), // <= Here
                            contentType: 'application/pdf'
                        },
                        {
                            filename: 'Imagereport.pdf', // <= Here: made sure file name match
                            path: path.join(__dirname, '../uploads/invoices/'+formulario.imageReportUrl), // <= Here
                            contentType: 'application/pdf'
                        }
                    ]
                }
                transporter.sendMail(mail, function (err, info) {
                    if (err){
                        console.log(err);
                    }else{
                        console.log(info);
                    }
                });
            })
        }
        break;
        case 5:
            {
                await RequestSchema.aggregate([
                    {
                        $match: {
                            _id:ObjectId(formulario.id),
                        }
                    },
                    {
                        $lookup:{
                            from: 'users',
                            localField: 'userId',
                            foreignField: 'id',
                            as: 'userData'
                        }
                    },
                ], async (err, property) => {
                   const mail = {
                        from: `${fromName} <${fromEmail}>`,
                        to: property[0].userData[0].mail,// Cambia esta parte por el destinatario
                        subject: 'Your request is ready to be downloaded',
                        html: 'Hello '+ property[0].userData[0].name+',<br><br>'+
                        'You have requested '+property[0].requestType+' and it is ready to be download.'+
                         'You can download the attachment from this email or you can also download it directly from the service manager.<br>'+

                        'If you have any questions or requests please don’t hesitate to reply back to this email or call us during business hours.<br><br>'+
                        emailFooter,

                        attachments:[
                            {
                                filename: 'Request.pdf', // <= Here: made sure file name match
                                path: path.join(__dirname, '../uploads/invoices/'+formulario.document), // <= Here
                                contentType: 'application/pdf'
                            }
                        ]
                    }
                    transporter.sendMail(mail, function (err, info) {
                        if (err){
                            console.log(err);
                        }else{
                            console.log(info);
                        }
                    });
                })
        
        
               
            }
        break;
        case 6:
            const mail = {
                from: `${fromName} <${fromEmail}>`,
                to: managerEmail, // Cambia esta parte por el destinatario
                subject: 'New service',
                html: 'Hello manager, there is a new free quote, check your manager API: <a href="${appUrl}/manager">Manager</a><br><br><br><br>'+
                'Full name: '+formulario.name+'<br>'+
                'Email: '+formulario.mail+'<br>'+
                'Phone number: '+formulario.phoneNumber+'<br>'+
                'Note: '+formulario.note+'<br>'
            }
            transporter.sendMail(mail, function (err, info) {
                if (err){
                    console.log(err);
                }else{
                    console.log(info);
                }
            });
        break;
        case 7:{
            await ServiceFormSchema.aggregate([
                {
                    $match: {
                        _id:ObjectId(formulario.id),
                    }
                },
                {
                    $lookup:{
                        from: 'users',
                        localField: 'userId',
                        foreignField: 'id',
                        as: 'userData'
                    }
                },
            ], async (err, property) => {
                const user=await userSchema.findOne({id:property[0].userId});
                const project=await projectSchema.findOne({id:property[0].projectId});
                const mail = {
                    from: `${fromName} <${fromEmail}>`,
                    to: property[0].userData[0].mail,// Cambia esta parte por el destinatario
                    subject: `${companyName} has finalized service for `+project.name,
                    html: 'Hello <strong>'+ user.name +'</strong>,<br><br>'+
                    'We have made a Proposal to start our work on '+project.name+'. Once again, we appreciate the vote of confidence in having us conduct this work for '+project.name+
                    '. Please see the attached proposal. This information will be stored as a history on our service manager if you ever need to access this information in the future.<br>'+
                    'If you have any questions or requests please don’t hesitate to reply back to this email or call us during business hours.<br><br>'+
                    emailFooter,
                    
                    attachments:[
                        {
                            filename: 'Proposal.pdf', // <= Here: made sure file name match
                            path: path.join(__dirname, '../uploads/invoices/'+formulario.proposalUrl), // <= Here
                            contentType: 'application/pdf'
                        }
                    ]
                }
                transporter.sendMail(mail, function (err, info) {
                    if (err){
                        console.log(err);
                    }else{
                        console.log(info);
                    }
                });
            })
        }
        break;
        case 8:{
            await ServiceFormSchema.aggregate([
                {
                    $match: {
                        _id:ObjectId(formulario.data._id),
                    }
                },
                {
                    $lookup:{
                        from: 'users',
                        localField: 'userId',
                        foreignField: 'id',
                        as: 'userData'
                    }
                },
                {
                    $lookup:{
                        from: 'users',
                        localField: 'userId',
                        foreignField: 'id',
                        as: 'userData'
                    }
                }
            ], async (err, property) => {
                const user = await userSchema.findOne({id:property[0].userId});
                const project = await projectSchema.findOne({id:property[0].projectId});
                const mail = {
                    from: `${fromName} <${fromEmail}>`,
                    to: user.mail, // Cambia esta parte por el destinatario
                    subject: 'Your inspection is scheduled',
                    html: 'Hello <strong>'+ user.name +'</strong>,<br><br>'+

                    'This is a notification email to let you know your project '+project.name+' is now on status: '+ property[0].status+'. '+
                    'If you have any questions or requests, you can always reply back to this email or call us during business hours on our phone below..<br><br>'+

                    emailFooter,
                }
                transporter.sendMail(mail, function (err, info) {
                    if (err){
                        console.log(err);
                    }else{
                        console.log(info);
                    }
                });
            })
        }
        case 9:{

            const mail = {
                from: `${fromName} <${fromEmail}>`,
                to: formulario.user.mail, // Cambia esta parte por el destinatario
                subject: `${companyName} - Password Recovery`,
                html: 'Hello, '+formulario.user.name+'<br><br>'+
                'To Reset yout password you must follow a few more steps:<br>'+
                '1. Click on this link: <a href="'+formulario.url+'">Recover password</a><br>'+
                '2. Create your new password.<br>'+
                '3. Login. <br><br>'+
                'If you experience any problemn following this steps feel free to reply this mail<br><br>'+
                emailFooter,
            };
            transporter.sendMail(mail, function (err, info) {
                if (err){
                    console.log(err);
                }else{
                    console.log(info);
                }
            });
        }
        default:
        break;
    }
   
};