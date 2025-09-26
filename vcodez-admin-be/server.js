const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const { newclient, connectDB } = require("./monogodbconnection");
const Trainer = require("./Trainerschema");
const nodemailer = require('nodemailer');
const crypto = require('crypto');
const dayjs = require("dayjs");


dotenv.config();
const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

connectDB();

// Store OTPs temporarily (in production, consider using Redis or database)
const otpStorage = new Map();

// Configure nodemailer transporter
// Configure nodemailer transporter
const transporter = nodemailer.createTransport({
    service: 'gmail', // or your email service
    auth: {
        user: process.env.EMAIL_USER, // your email
        pass: process.env.EMAIL_PASS // your app password
    }
});

// Generate 6-digit OTP
const generateOTP = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};

// Send OTP endpoint
app.post('/send-otp', async (req, res) => {
    try {
        const { email, name } = req.body;

        if (!email || !name) {
            return res.status(400).json({ 
                success: false, 
                message: 'Email and name are required' 
            });
        }

        // Generate OTP
        const otp = generateOTP();
        const expiryTime = Date.now() + 10 * 60 * 1000; // 10 minutes expiry

        // Store OTP with expiry
        otpStorage.set(email, {
            otp: otp,
            expiryTime: expiryTime,
            attempts: 0
        });

        // Email template
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: email,
            subject: 'VCodez - Email Verification Code',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9fafb;">
                    <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px; text-align: center; margin-bottom: 30px;">
                        <h1 style="color: white; margin: 0; font-size: 28px;">VCodez Training Platform</h1>
                        <p style="color: #e0e7ff; margin: 10px 0 0 0; font-size: 16px;">Trainer Registration Verification</p>
                    </div>
                    
                    <div style="background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
                        <h2 style="color: #1f2937; margin: 0 0 20px 0;">Hello ${name}!</h2>
                        <p style="color: #6b7280; font-size: 16px; line-height: 1.5; margin-bottom: 30px;">
                            Thank you for registering as a trainer with VCodez. To complete your registration, please verify your email address using the verification code below:
                        </p>
                        
                        <div style="text-align: center; margin: 30px 0;">
                            <div style="background: linear-gradient(135deg, #3b82f6 0%, #06b6d4 100%); display: inline-block; padding: 20px 40px; border-radius: 10px; margin-bottom: 20px;">
                                <span style="color: white; font-size: 32px; font-weight: bold; letter-spacing: 8px; font-family: monospace;">${otp}</span>
                            </div>
                            <p style="color: #6b7280; font-size: 14px; margin: 0;">
                                This code will expire in <strong>10 minutes</strong>
                            </p>
                        </div>
                        
                        <div style="background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0; border-radius: 5px;">
                            <p style="color: #92400e; margin: 0; font-size: 14px;">
                                <strong>Security Notice:</strong> If you didn't request this verification code, please ignore this email. Do not share this code with anyone.
                            </p>
                        </div>
                        
                        <p style="color: #6b7280; font-size: 14px; line-height: 1.5;">
                            If you have any questions or need assistance, please contact our support team.
                        </p>
                    </div>
                    
                    <div style="text-align: center; margin-top: 30px; padding: 20px;">
                        <p style="color: #9ca3af; font-size: 12px; margin: 0;">
                            © 2024 VCodez Training Platform. All rights reserved.
                        </p>
                        <p style="color: #9ca3af; font-size: 12px; margin: 5px 0 0 0;">
                            This is an automated message, please do not reply to this email.
                        </p>
                    </div>
                </div>
            `
        };

        // Send email
        await transporter.sendMail(mailOptions);

        console.log(`OTP sent to ${email}: ${otp}`); // Remove in production

        res.json({ 
            success: true, 
            message: 'OTP sent successfully' 
        });

    } catch (error) {
        console.error('Error sending OTP:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to send OTP' 
        });
    }
});

// Verify OTP endpoint
app.post('/verify-otp', async (req, res) => {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({ 
                success: false, 
                message: 'Email and OTP are required' 
            });
        }

        const storedOtpData = otpStorage.get(email);

        if (!storedOtpData) {
            return res.status(400).json({ 
                success: false, 
                message: 'No OTP found for this email' 
            });
        }

        // Check if OTP is expired
        if (Date.now() > storedOtpData.expiryTime) {
            otpStorage.delete(email);
            return res.status(400).json({ 
                success: false, 
                message: 'OTP has expired' 
            });
        }

        // Check attempts limit (max 3 attempts)
        if (storedOtpData.attempts >= 3) {
            otpStorage.delete(email);
            return res.status(400).json({ 
                success: false, 
                message: 'Maximum attempts exceeded' 
            });
        }

        // Verify OTP
        if (storedOtpData.otp === otp) {
            // OTP verified successfully
            otpStorage.delete(email);
            
            res.json({ 
                success: true, 
                message: 'OTP verified successfully' 
            });
        } else {
            // Incorrect OTP, increment attempts
            storedOtpData.attempts += 1;
            otpStorage.set(email, storedOtpData);
            
            res.status(400).json({ 
                success: false, 
                message: `Invalid OTP. ${3 - storedOtpData.attempts} attempts remaining` 
            });
        }

    } catch (error) {
        console.error('Error verifying OTP:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to verify OTP' 
        });
    }
});

// Your existing trainer details endpoint
app.post('/trainerdetails', async (req, res) => {
    const { trainer_id, trainer_name, trainer_email, trainer_domains } = req.body;
    console.log('Received Register Data:', trainer_id);

    try {
        const db = newclient.db("vcodez");
        const collection = db.collection("trainers");
        const newTrainer = await new Trainer({
            trainer_id: trainer_id,
            trainer_name: trainer_name,
            trainer_email: trainer_email,
            trainer_domains: trainer_domains,
            status:'active',
            role:'trainer'
        });
        await collection.insertOne(newTrainer);

        res.status(201).json({ message: 'Trainer details saved successfully', trainer: newTrainer });
    } catch (error) {
        console.error('Error saving trainer details:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

app.post('/gettrainerdetails', async (req, res) => {
    try {
        const db = newclient.db("vcodez");
        const collection = db.collection("trainers");

        // Convert cursor to array
        const newTrainer = await collection.find({}).toArray();

        res.status(200).json({ trainer: newTrainer });
    } catch (error) {
        console.error("Error fetching trainers:", error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

app.post('/getbatches', async (req, res) => {
       const { trainer_id } = req.body;
    console.log('Received Trainer ID for fetching batches:', trainer_id);

    try {
        const db = newclient.db("vcodez");
        const batchCollection = db.collection("batches");
        if(trainer_id){
              const batches = await batchCollection.find({trainer_id:trainer_id}).toArray();

        console.log('Fetched Batches:', batches);
        res.status(200).json({ batches: batches }); 
        }
       
    } catch (error) {
        console.error('Error fetching batches:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

app.post('/getstudents', async (req, res) => {
    /* const { batch_id,trainer_id } = req.body || {};
    console.log('Received Batch ID for fetching students:', batch_id)
    console.log('Received Trainer ID for fetching students:', trainer_id) */

    try {
        const db = newclient.db("vcodez");
        const studentCollection = db.collection("students");

        /* if(!batch_id){
          const students = await studentCollection.find({ trainer_id: trainer_id }).toArray();
                            res.status(200).json({ students: students });
                        }
        if(!trainer_id){
            const students = await studentCollection.find({ batch_id: batch_id }).toArray();
                            res.status(200).json({ students: students });
                                    console.log('Fetched Students:', students);
        } */

        const students = await studentCollection.find().toArray();
        res.status(200).json({ students: students });

    } catch (error) {
        console.error('Error fetching students:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

app.post("/edittrainerdetails", async (req, res) => {
    const { trainer_id, status } = req.body;
    console.log(trainer_id, status);
    
    try {
        const db = newclient.db("vcodez");
        const collection = db.collection("trainers");
        const result = await collection.updateOne(
            { trainer_id: trainer_id },         // filter
            { $set: { status: status } }        // update field
        );
        res.status(200).json({ message: "Trainer status changed successfully" });

    } catch (error) {
        console.error('Error changing status:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

// Clean up expired OTPs periodically
setInterval(() => {
    const now = Date.now();
    for (const [email, data] of otpStorage.entries()) {
        if (now > data.expiryTime) {
            otpStorage.delete(email);
            console.log(`Expired OTP removed for: ${email}`);
        }
    }
}, 5 * 60 * 1000); // Clean up every 5 minutes
app.post('/getattendance', async (req, res)=>{
    const { batch_id} = req.body;
    console.log('Received Batch ID for fetching attendance:', batch_id);

    

    try {
        const db= newclient.db("vcodez");
        const attendanceCollection = db.collection("attendances");

        
   
          
            
            const attendance = await attendanceCollection.find({ batch_id: batch_id }).toArray();
            res.status(200).json({ attendance: attendance });
            return;

  
    }
        
        catch (error) {
            console.error('Error fetching attendance:', error);
            res.status(500).json({ message: 'Internal server error' });
            
        }
    
})
app.post('/getstudentsdetails', async (req, res) => {
    const { batch_id,trainer_id } = req.body;
    console.log('Received Batch ID for fetching students:', batch_id)
    console.log('Received Trainer ID for fetching students:', trainer_id)

    try {
        const db= newclient.db("vcodez");
        const studentCollection = db.collection("students");
      if(!batch_id){
          const students = await studentCollection.find({ trainer_id: trainer_id }).toArray();
                            res.status(200).json({ students: students });

      }
                    const students = await studentCollection.find({ batch_id: batch_id }).toArray();
                            res.status(200).json({ students: students });
                                    console.log('Fetched Students:', students);




        
    
    }
        
        catch (error) {
            console.error('Error fetching students:', error);
            res.status(500).json({ message: 'Internal server error' });
            
        }
});
app.post("/getbatchesdetails",async(req,res)=>{
  

    try {
        const db = newclient.db("vcodez");
        const batchCollection = db.collection("batches");
      
        const batches = await batchCollection.find().toArray();

        console.log('Fetched Batches:', batches);
        res.status(200).json({ batches: batches });
    } catch (error) {
        console.error('Error fetching batches:', error);
        res.status(500).json({ message: 'Internal server error' });
    }

})
app.post("/editbatchesdetails",async(req,res)=>{
    const {status,batch_id}=req.body;
    console.log(status,batch_id)
    try{
        const db = newclient.db("vcodez");
        const collection = db.collection("batches");
          const result = await collection.updateOne(
            { batch_id: batch_id },         // filter
            { $set: { status: status } }        // update field
        );
        res.status(200).json({ message: "batch status updated successfully" });


    }catch(error){
        console.error('Error in updating batch status:', error);
        res.status(500).json({ message: 'Internal server error' });

    }
})

app.post("/adddomains",async(req,res)=>{
    const{  domain_id,
          domain}=req.body
          console.log(domain_id,
          domain)
    try{
          const db = newclient.db("vcodez");
        const collection = db.collection("domain");
   
        await collection.insertOne({
            domain_id:domain_id,
            domain:domain

        });

        res.status(201).json({ message: 'Domain add successfully'});


    }
    catch(error){
console.error('Error in adding domain:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
    
})
app.post("/getdomains",async(req,res)=>{
     try{
          const db = newclient.db("vcodez");
        const collection = db.collection("domain");
        const domains = await collection.find().toArray();

   
       
console.log("domains:",domains)
        res.status(201).json({ domains:domains});


    }
    catch(error){
console.error('Error in fetching the domains', error);
        res.status(500).json({ message: 'Internal server error' });
    }
    

})
app.post("/deletedomain", async (req, res) => {
  const { domain_id } = req.body;

  try {
    const db = newclient.db("vcodez");
    const collection = db.collection("domain");

    // Convert to ObjectId if your domain_id is MongoDB _id
    const result = await collection.deleteOne({ domain_id:domain_id });

    if (result.deletedCount === 0) {
      return res.status(404).json({ message: "Domain not found" });
    }

    res.status(200).json({ message: "Domain deleted successfully" });
  } catch (error) {
    console.error("Error in deleting the domain", error);
    res.status(500).json({ message: "Internal server error" });
  }
});
app.post("/deletetrainerdomains", async (req, res) => {
  const { trainer_id, trainer_domains } = req.body; // 👈 single domain to delete
  console.log("Deleting domain:", trainer_domains, "for trainer:", trainer_id);

  try {
    const db = newclient.db("vcodez");
    const collection = db.collection("trainers");

    // Remove the given domain from the trainer's domain array
    const result = await collection.updateOne(
      { trainer_id: trainer_id },
      { $pull: { trainer_domains: trainer_domains } }
    );

    if (result.modifiedCount > 0) {
      res.status(200).json({ message: "Domain deleted successfully" });
    } else {
      res.status(404).json({ message: "Trainer or domain not found" });
    }
  } catch (error) {
    console.error("Error deleting trainer domain:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});
app.post("/addtrainerdomains", async (req, res) => {
  const { trainer_id, trainer_domain } = req.body; 
  console.log("Adding domain:", trainer_domain, "for trainer:", trainer_id);

  try {
    const db = newclient.db("vcodez");
    const collection = db.collection("trainers");

    // Add the given domain to the trainer's domain array (avoid duplicates with $addToSet)
    const result = await collection.updateOne(
      { trainer_id: trainer_id },
      { $addToSet: { trainer_domains: trainer_domain } }
    );

    if (result.modifiedCount > 0) {
      res.status(200).json({ message: "Domain added successfully" });
    } else {
      res.status(404).json({ message: "Trainer not found" });
    }
  } catch (error) {
    console.error("Error adding trainer domain:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});
app.post("/getactivities",async(req,res)=>{

    try{
         const db = newclient.db("vcodez");
    const collection = db.collection("activities");
  
   const result=await collection.find().toArray()
          res.status(200).json({activities:result });



    }
    catch(error){
         console.error("Error getting trainers activities:", error);
    res.status(500).json({ message: "Internal server error" });

    }
})
app.post("/getselectedactivities",async(req,res)=>{
    const{selecteddate}=req.body
    console.log("date that is selected:",selecteddate)
        try{
         const db = newclient.db("vcodez");
    const collection = db.collection("activities");
      const formattedDate = dayjs().format("D/M/YYYY");

      console.log("today's date: ",formattedDate)
    if(selecteddate === ''){
        const result=await collection.find({
    changes_date:formattedDate

   }).toArray()
          res.status(200).json({activities:result });

    }
  
   const result=await collection.find({
    changes_date:selecteddate

   }).toArray()
          res.status(200).json({activities:result });



    }
    catch(error){
         console.error("Error getting trainers activities:", error);
    res.status(500).json({ message: "Internal server error" });

    }

})
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));