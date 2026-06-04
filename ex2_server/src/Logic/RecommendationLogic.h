#ifndef RECOMMENDATION_LOGIC_H
#define RECOMMENDATION_LOGIC_H

#include <unordered_map>
#include <unordered_set>
#include <vector>

class RecommendationLogic {
public:
    // Constructor and Destructor
    RecommendationLogic(std::unordered_map<int, std::unordered_set<int>>& data);
    ~RecommendationLogic();

    // Method to add user-product interactions
    void addUserProductInteraction(int userId, const std::unordered_set<int>& productIds);

    // Method to get recommendations for a user based on a product
    std::vector<int> getRecommendations(int userId, int productId);

private:
    // Data structure to hold user-product interactions (userId -> set of productIds)
    std::unordered_map<int, std::unordered_set<int>>& data;

    // Helper function to calculate similarity between two users based on common products
    int calculateSimilarity(int userId1, int userId2);
};

#endif // RECOMMENDATION_LOGIC_H