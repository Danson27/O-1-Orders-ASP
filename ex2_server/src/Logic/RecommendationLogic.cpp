#include "RecommendationLogic.h"
#include <algorithm>
#include <iostream>

using namespace std;

RecommendationLogic::RecommendationLogic(unordered_map<int, unordered_set<int>>& inputData) : data(inputData) {
}


RecommendationLogic::~RecommendationLogic() {
    // Cleanup if necessary
}

vector<int> RecommendationLogic::getRecommendations(int userId, int productId) {
    unordered_map<int, int> productScores;  // Product ID -> relevance score

    // Iterate over all users and calculate similarity
    for (const auto& [otherUserId, otherProducts] : data) {
        if (userId == otherUserId) continue;  // Skip the target user

        // Calculate similarity between the current user and another user
        int similarity = calculateSimilarity(userId, otherUserId);

        // If similarity > 0, consider this user for recommendations
        if (similarity > 0 && otherProducts.find(productId) != otherProducts.end()) {
            for (int otherProduct : otherProducts) {
                if (otherProduct != productId && data[userId].find(otherProduct) == data[userId].end()) {  // Don't recommend the same product
                    // Calculate the weight for this product based on similarity
                    productScores[otherProduct] += similarity;  // Add similarity as weight
                }
            }
        }
    }

    // Sort products by their relevance score (higher score = higher relevance)
    // Then by product ID (ascending order) if the scores are equal
    vector<int> recommendations;
    for (const auto& [product, score] : productScores) {
        recommendations.push_back(product);
    }

    // Sort first by relevance score (descending), then by product ID (ascending)
    sort(recommendations.begin(), recommendations.end(), 
              [&productScores](int a, int b) {
                  if (productScores[a] == productScores[b]) {
                      // If scores are the same, sort by product ID in ascending order
                      return a < b;
                  }
                  return productScores[a] > productScores[b];  // Otherwise, sort by relevance score
              });

    // Ensure that no more than 10 products are recommended
    if (recommendations.size() > 10) {
        recommendations.resize(10);  // Trim the list to the top 10 products
    }

    return recommendations;
}

int RecommendationLogic::calculateSimilarity(int userId1, int userId2) {
    int commonCount = 0;
    
    // Fetch the sets of products for both users
    const auto& products1 = data[userId1];
    const auto& products2 = data[userId2];

    // Count how many products the two users have in common
    for (int product : products1) {
        if (products2.find(product) != products2.end()) {
            commonCount++;  // Increment for each shared product
        }
    }

    return commonCount;  // Return the similarity score
}