// Firebase Rating Service
// Uses Firebase v12 CDN

class RatingService {
  constructor() {
    this.publicRatingsCollection = 'publicRatings';
    this.userRatingsCollection = 'userRatings';
  }

  // Generate anonymous user ID
  generateAnonymousId() {
    return 'anonymous_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now();
  }

  // Get or create anonymous user ID
  getAnonymousUserId() {
    let userId = localStorage.getItem('anonymousUserId');
    if (!userId) {
      userId = this.generateAnonymousId();
      localStorage.setItem('anonymousUserId', userId);
    }
    return userId;
  }

  // Save a public rating (replaces any existing rating for same username by same user)
  async savePublicRating(ratingData) {
    try {
      const userId = this.getAnonymousUserId();
      const username = ratingData.socialMediaUsername.toLowerCase().trim();
      
      // Check if user already rated this username
      const existingRating = await this.getUserRatingForUsername(username, userId);
      
      if (existingRating) {
        // Update existing rating
        await this.updatePublicRating(existingRating.id, ratingData);
        return { success: true, message: 'Rating updated successfully!', isUpdate: true };
      } else {
        // Create new rating
        const rating = {
          username: username,
          rating: ratingData.score,
          category: ratingData.category,
          raterId: userId,
          date: new Date().toISOString(),
          answers: ratingData.answers,
          preferences: ratingData.preferences,
          isPublic: true
        };
        
        await window.firebaseDb.collection(this.publicRatingsCollection).add(rating);
        return { success: true, message: 'Rating saved successfully!', isUpdate: false };
      }
    } catch (error) {
      console.error('Error saving public rating:', error);
      return { success: false, message: 'Failed to save rating. Please try again.' };
    }
  }

  // Update existing public rating
  async updatePublicRating(ratingId, ratingData) {
    try {
      await window.firebaseDb.collection(this.publicRatingsCollection).doc(ratingId).update({
        rating: ratingData.score,
        category: ratingData.category,
        date: new Date().toISOString(),
        answers: ratingData.answers,
        preferences: ratingData.preferences
      });
    } catch (error) {
      console.error('Error updating rating:', error);
      throw error;
    }
  }

  // Get user's rating for a specific username
  async getUserRatingForUsername(username, userId) {
    try {
      const querySnapshot = await window.firebaseDb
        .collection(this.publicRatingsCollection)
        .where('username', '==', username.toLowerCase().trim())
        .where('raterId', '==', userId)
        .get();
      
      if (!querySnapshot.empty) {
        const doc = querySnapshot.docs[0];
        return { id: doc.id, ...doc.data() };
      }
      return null;
    } catch (error) {
      console.error('Error getting user rating:', error);
      return null;
    }
  }

  // Search for ratings by username
  async searchRatingsByUsername(username) {
    try {
      const querySnapshot = await window.firebaseDb
        .collection(this.publicRatingsCollection)
        .where('username', '==', username.toLowerCase().trim())
        .get();
      
      const ratings = [];
      
      querySnapshot.forEach((doc) => {
        ratings.push({ id: doc.id, ...doc.data() });
      });
      
      // Sort by date in JavaScript (since we can't use orderBy without index)
      ratings.sort((a, b) => new Date(b.date) - new Date(a.date));
      
      return ratings;
    } catch (error) {
      console.error('Error searching ratings:', error);
      return [];
    }
  }

  // Delete a rating (only if user owns it)
  async deleteRating(ratingId) {
    try {
      const userId = this.getAnonymousUserId();
      
      // First check if user owns this rating
      const rating = await this.getRatingById(ratingId);
      
      if (rating && rating.raterId === userId) {
        await window.firebaseDb.collection(this.publicRatingsCollection).doc(ratingId).delete();
        return { success: true, message: 'Rating deleted successfully!' };
      } else {
        return { success: false, message: 'You can only delete your own ratings.' };
      }
    } catch (error) {
      console.error('Error deleting rating:', error);
      return { success: false, message: 'Failed to delete rating. Please try again.' };
    }
  }

  // Get rating by ID
  async getRatingById(ratingId) {
    try {
      const doc = await window.firebaseDb.collection(this.publicRatingsCollection).doc(ratingId).get();
      if (doc.exists) {
        return { id: doc.id, ...doc.data() };
      }
      return null;
    } catch (error) {
      console.error('Error getting rating by ID:', error);
      return null;
    }
  }

  // Get user's own ratings
  async getUserRatings() {
    try {
      const userId = this.getAnonymousUserId();
      const querySnapshot = await window.firebaseDb
        .collection(this.publicRatingsCollection)
        .where('raterId', '==', userId)
        .get();
      
      const ratings = [];
      
      querySnapshot.forEach((doc) => {
        ratings.push({ id: doc.id, ...doc.data() });
      });
      
      // Sort by date in JavaScript (since we can't use orderBy without index)
      ratings.sort((a, b) => new Date(b.date) - new Date(a.date));
      
      return ratings;
    } catch (error) {
      console.error('Error getting user ratings:', error);
      return [];
    }
  }

  // Calculate statistics for a username
  calculateStats(ratings) {
    if (!ratings || ratings.length === 0) {
      return {
        totalRatings: 0,
        averageRating: 0,
        highestRating: 0,
        lowestRating: 0,
        categories: {}
      };
    }

    try {
      const totalRatings = ratings.length;
      const sum = ratings.reduce((acc, rating) => acc + (rating.rating || 0), 0);
      const averageRating = (sum / totalRatings).toFixed(1);
      const validRatings = ratings.filter(r => typeof r.rating === 'number');
      const highestRating = validRatings.length > 0 ? Math.max(...validRatings.map(r => r.rating)) : 0;
      const lowestRating = validRatings.length > 0 ? Math.min(...validRatings.map(r => r.rating)) : 0;
      
      // Count categories
      const categories = {};
      ratings.forEach(rating => {
        if (rating.category) {
          categories[rating.category] = (categories[rating.category] || 0) + 1;
        }
      });

      return {
        totalRatings,
        averageRating: parseFloat(averageRating),
        highestRating,
        lowestRating,
        categories
      };
    } catch (error) {
      console.error('Error calculating stats:', error);
      return {
        totalRatings: 0,
        averageRating: 0,
        highestRating: 0,
        lowestRating: 0,
        categories: {}
      };
    }
  }
}

// Make class available globally
window.RatingService = RatingService;
