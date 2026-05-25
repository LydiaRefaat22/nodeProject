const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

const developerSchema = new mongoose.Schema({
  username: {
    type: String,
    required: [true, 'Username is required'],
    //& if the used dosenot have the value this error (username is required )will appaer
    unique: true,
    trim: true,
    //&the spaces  removed
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    //&lowercase is  used here because if the name that  entered is  written small or  capital  considered thesame  name
    trim: true,
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: 6,
    select: false,   
    //& never return the password by default 
  },
  apiKey: {
    type: String,
    unique: true,
    default: () => uuidv4(), // auto-generated on creation
    //&  uuidv4() this is a library that generate a random and also a unique id 
    //& used arrow function because i want when every user is created will take an unique it 
    //& without arrow function this worked once time when the server is openned and also all users will take the same id 
  },
}, { timestamps: true });

//&before saving (developerSchema.pre)


developerSchema.pre('save', async function () {
  if (!this.isModified('password')) return ;
  //! when theuser enter the data and the password is not new   or mtified exisit from this function and then go the next middleware
  this.password = await bcrypt.hash(this.password, 12);
  //! if the password is new use hash take the string password and put into the bcrypt.hash
  //! this function return random and aslo long numbers that stored in database so the password as string is not stored  
 //! after finished that go to the next middleware
});

// Instance method to compare passwords
developerSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('Developer', developerSchema);