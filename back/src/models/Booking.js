import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    user: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'User', 
      required: true 
    },
    station: {
      id: { type: String, required: true },
      title: { type: String, required: true },
      address: { type: String },
      town: { type: String },
      state: { type: String },
      lat: { type: Number, required: true },
      lon: { type: Number, required: true },
      operators: { type: String },
      distance: { type: Number } // Distance from user when booking
    },
    bookingDetails: {
      startTime: { type: Date, required: true },
      endTime: { type: Date, required: true },
      duration: { type: Number, required: true }, // Duration in minutes
      vehicleType: { type: String, required: true }, // e.g., "Tesla Model 3", "Nissan Leaf"
      connectorType: { type: String }, // e.g., "Type 2", "CCS", "CHAdeMO"
      estimatedCost: { type: Number }, // Estimated cost in INR
      notes: { type: String }
    },
    status: { 
      type: String, 
      enum: ['pending', 'confirmed', 'active', 'completed', 'cancelled'], 
      default: 'pending' 
    },
    paymentStatus: { 
      type: String, 
      enum: ['pending', 'paid', 'refunded'], 
      default: 'pending' 
    },
    actualUsage: {
      startTime: { type: Date },
      endTime: { type: Date },
      energyConsumed: { type: Number }, // kWh
      actualCost: { type: Number } // Actual cost in INR
    },
    cancellationReason: { type: String },
    cancelledAt: { type: Date }
  },
  { timestamps: true }
);

// Index for efficient queries
bookingSchema.index({ user: 1, createdAt: -1 });
bookingSchema.index({ 'station.id': 1 });
bookingSchema.index({ status: 1 });
bookingSchema.index({ 'bookingDetails.startTime': 1 });

export default mongoose.model('Booking', bookingSchema);
