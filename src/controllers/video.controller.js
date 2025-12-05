const Video = require('../models/video.model');
const VideoView = require('../models/videoView.model');

// create a video
exports.createVideo = async (req, res) => {
  try {
    const { title, description, duration } = req.body;
    const video = new Video({
      title,
      description,
      duration,
      uploaderId: req.user._id
    });
    await video.save();
    res.status(201).json(video);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getVideo = async (req, res) => {
  try {
    const v = await Video.findById(req.params.id);
    if(!v) return res.status(404).json({ message: 'Video not found' });
    res.json(v);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.listVideos = async (req, res) => {
  try {
    const videos = await Video.find().sort({ createdAt: -1 }).limit(50);
    res.json(videos);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// watch route: must be subscriber; increments viewsCount and stores view for analytics
exports.watchVideo = async (req, res) => {
  try {
    const user = req.user;
    const videoId = req.params.id;
    // check subscription validity
    if(!user.isSubscriber || !user.subscription || new Date(user.subscription.expiryDate) < new Date()) {
      return res.status(402).json({ message: 'Subscribe to watch this video' });
    }

    // increment view count atomically
    const video = await Video.findByIdAndUpdate(videoId, { $inc: { viewsCount: 1 } }, { new: true });
    if(!video) return res.status(404).json({ message: 'Video not found' });

    // create analytic record
    await VideoView.create({
      videoId: video._id,
      userId: user._id,
      watchedAt: new Date(),
      ip: req.ip,
      device: req.headers['user-agent']
    });

    // In real app, return signed streaming URL from CDN; here return video metadata
    res.json({ message: 'Enjoy the video', video: { id: video._id, title: video.title, viewsCount: video.viewsCount } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};
