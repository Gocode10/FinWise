require('dotenv').config();
const express = require('express');
const app = express();
const mongoose = require('mongoose');
const authRoute = require('./routes/auth')
const incomeRoute = require('./routes/income');
const opportunityRoute = require('./routes/opportunity');
const investmentRoute = require('./routes/investment');
const goalRoute = require('./routes/goal');
const dashboardFullRoute = require('./routes/dashboardFull');
const habitRoute = require('./routes/habit');
const newsRoute = require('./service/newsService');
const cors = require('cors');

                
app.use(cors());

app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
        .then(()=> console.log('Connected'))
        .catch(err => console.error('MongoDB connection error:', err));

app.use('/api/auth',authRoute);
app.use('/api/income',incomeRoute);
app.use('/api/opportunity',opportunityRoute);
app.use('/api/investment',investmentRoute);
app.use('/api/goal', goalRoute);
app.use('/api/dashboard/full', dashboardFullRoute);
app.use('/api/habit', habitRoute);
app.use('/api/news', newsRoute);

const PORT = process.env.PORT || 5000;
app.listen(PORT, ()=>{console.log(`Server running on port ${PORT}`)});


module.exports = app;