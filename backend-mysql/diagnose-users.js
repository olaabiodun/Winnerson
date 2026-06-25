const mongoose = require('mongoose');

const MONGO_URI = 'mongodb+srv://abiodun2035_db_user:lyIG9XH3WYeczzvE@winnerson.4mjo3w4.mongodb.net/winnerson_plexus?retryWrites=true&w=majority&appName=winnerson';

const diagnose = async () => {
  await mongoose.connect(MONGO_URI);
  const db = mongoose.connection.db;

  const users = await db.collection('users').find({}).toArray();
  
  console.log(`Checking ${users.length} users...`);
  
  const emails = {};
  const roles = {};
  
  users.forEach((u, i) => {
    // Check email
    const email = u.email ? u.email.toLowerCase().trim() : null;
    if (!email) {
      console.log(`User at index ${i} (ID: ${u._id}) has NO email!`);
    } else {
      if (emails[email]) {
        console.log(`Duplicate email found: "${email}" (IDs: ${emails[email]._id} and ${u._id})`);
      }
      emails[email] = u;
    }
    
    // Check role
    roles[u.role] = (roles[u.role] || 0) + 1;

    // Check name
    if (!u.name) {
      console.log(`User (ID: ${u._id}) has NO name!`);
    }

    // Check password
    if (!u.password) {
      console.log(`User (ID: ${u._id}) has NO password!`);
    }
  });
  
  console.log('Roles breakdown:', roles);
  
  await mongoose.disconnect();
};

diagnose();
