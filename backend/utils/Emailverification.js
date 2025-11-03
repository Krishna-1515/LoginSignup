const nodemailer = require('nodemailer')

const sender = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.SMTP_EMAIL,
        pass: process.env.SMTP_PASS
    }
})

const EmailVerificationinfo = async (to, userName, verficationLink) => {
    try {
        await sender.sendMail({
            from: process.env.SMTP_EMAIL,
            to,
            subject: 'Verfication Email',
            html: `
            <div>
               <h2> Hello ${userName} </h2>
               <p>Thanks for registering.Please verfiy your Email by clicking the below link</p>
               <a href='${verficationLink}'>Verfiy</a>
            </div>
            `
        })
        console.log('Email sent..')
    } catch (error) {
        console.log(error)
    }
}

module.exports = EmailVerificationinfo