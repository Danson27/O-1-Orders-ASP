const express = require('express');
const router = express.Router();

const userController = require('../controllers/tokenController');


router.post('/',userController.createToken);


module.exports = router;