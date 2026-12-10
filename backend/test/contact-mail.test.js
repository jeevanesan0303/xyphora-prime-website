import {test} from 'node:test';
import assert from 'node:assert/strict';
import {sendContactMail} from '../src/contact-mail.js';
const body={name:'Test',email:'customer@example.com',message:'Test enquiry'};
test('missing configuration',async()=>assert.equal(await sendContactMail({},body),'not_configured'));
test('fixed recipient and customer reply address',async()=>{
 const status=await sendContactMail({RESEND_API_KEY:'test',CONTACT_FROM_EMAIL:'website@example.com'},body,async(url,opts)=>{
 const data=JSON.parse(opts.body);assert.deepEqual(data.to,['info@xyphoraprime.com']);assert.equal(data.reply_to,body.email);assert.equal(data.text.includes(body.message),true);return {ok:true};});assert.equal(status,'accepted');});
test('provider rejection',async()=>assert.equal(await sendContactMail({RESEND_API_KEY:'test',CONTACT_FROM_EMAIL:'website@example.com'},body,async()=>({ok:false})),'failed'));
