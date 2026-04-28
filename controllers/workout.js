const Workout = require('../models/Workout');

module.exports.getAllWorkouts = (req, res) => {
    return Workout.find({ userId: req.user.id })
        .then(workouts => {
            res.status(200).send({
            	workouts: workouts
            });
        })
        .catch(err => {
            res.status(500).send({ message: 'Error fetching workouts', error: err.message });
        });
};

module.exports.addWorkout = (req, res) => {

    const { name, duration } = req.body;
    if(!name || !duration) {
        return res.status(400).send({ message: 'Name and duration are required' });
    }

    const newWorkout = new Workout({
        name,
        duration,
        userId: req.user.id
    });

    return newWorkout.save()
        .then(result => {
            res.status(201).send(result);
        })
        .catch(err => {
            res.status(500).send({ message: err.message });
        });
};

module.exports.updateWorkout = (req, res)=>{

    let updatedWorkout = {
        name: req.body.name,
        duration: req.body.duration
    }

    return Workout.findByIdAndUpdate(req.params.workoutId, updatedWorkout, { new: true })
    .then(workout => {
        if(workout) {
            return res.status(200).send({
                message: 'Workout updated successfully',
                updatedWorkout: workout
            });
        } else {
            return res.status(404).send({ message: 'Workout not found' });
        }
    })
    .catch(err => errorHandler(err, req, res));
};

module.exports.deleteWorkout = (req, res)=>{

    return Workout.findByIdAndDelete({
    	_id: req.params.workoutId,
    	userId: req.user.id
    })
    .then(workout => {
        if(workout) {
            return res.status(200).send({
                message: 'Workout deleted successfully'
            });
        } else {
            return res.status(404).send({ message: 'Workout not found' });
        }
    })
    .catch(err => errorHandler(err, req, res));
};

module.exports.completeWorkoutStatus = (req, res) => {

    return Workout.findById(req.params.workoutId)
    .then(workout => {
        if(!workout) {
            return res.status(404).send({
                message: 'Workout not found'
            });
        }

        if(workout.status === 'completed') {
            workout.status = 'pending'
        }else if(workout.status === 'pending') {
            workout.status = 'completed'
        }

        return workout.save().then(updatedWorkout => {
            return res.status(200).send({
                message: 'Workout status updated successfully',
                updatedWorkout: updatedWorkout
            });
        });
    })
    .catch(error => errorHandler(error, req, res));
};