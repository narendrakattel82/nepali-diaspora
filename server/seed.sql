-- Seed data for Nepali Diaspora Platform
-- Run this after creating the schema to populate initial categories

-- Insert main categories
INSERT INTO categories (name, slug, description, icon, color, display_order, is_topic_based) VALUES
('General Chat', 'general-chat', 'Casual conversations and introductions. Meet fellow Nepalis from around the world.', '💬', '#DC143C', 1, true),
('Life Abroad', 'life-abroad', 'Share your experiences living outside Nepal. Tips, challenges, and success stories.', '✈️', '#003893', 2, true),
('Remittances & Finance', 'remittances-finance', 'Discuss money transfers, banking, investments, and financial planning.', '💰', '#D4AF37', 3, true),
('Nepal News & Politics', 'nepal-news-politics', 'Stay updated with current affairs and discuss Nepal''s political landscape.', '📰', '#E07856', 4, true),
('Culture & Festivals', 'culture-festivals', 'Celebrate Dashain, Tihar, Teej, and other cultural traditions together.', '🎉', '#FF9933', 5, true),
('Education & Career', 'education-career', 'Discuss education opportunities, career advice, and professional development.', '🎓', '#2E8B57', 6, true),
('Health & Wellness', 'health-wellness', 'Mental health, physical fitness, and healthcare discussions.', '🏥', '#4169E1', 7, true),
('Food & Recipes', 'food-recipes', 'Share your favorite Nepali recipes, cooking tips, and food experiences.', '🍛', '#FF6B6B', 8, true);

-- Insert location-based categories
INSERT INTO categories (name, slug, description, icon, color, display_order, is_location_based) VALUES
('USA Community', 'usa-community', 'For Nepalis living in the United States', '🇺🇸', '#B22234', 10, true),
('UK Community', 'uk-community', 'For Nepalis living in the United Kingdom', '🇬🇧', '#012169', 11, true),
('Australia Community', 'australia-community', 'For Nepalis living in Australia', '🇦🇺', '#00008B', 12, true),
('Canada Community', 'canada-community', 'For Nepalis living in Canada', '🇨🇦', '#FF0000', 13, true),
('Gulf Countries', 'gulf-countries', 'For Nepalis in UAE, Qatar, Saudi Arabia, and other Gulf nations', '🌍', '#006B3F', 14, true),
('Europe Community', 'europe-community', 'For Nepalis across European countries', '🇪🇺', '#003399', 15, true),
('Asia Pacific', 'asia-pacific', 'For Nepalis in Japan, South Korea, Singapore, Malaysia, and other Asian countries', '🌏', '#CC0000', 16, true);

-- Insert ethnic/community-based categories
INSERT INTO categories (name, slug, description, icon, color, display_order, is_ethnic_based) VALUES
('Newari Community', 'newari-community', 'नेवा: समुदाय - Connect with fellow Newars worldwide', '🏛️', '#8B4513', 20, true),
('Tamang Community', 'tamang-community', 'तामाङ समुदाय - Space for Tamang cultural discussions', '🏔️', '#654321', 21, true),
('Gurung Community', 'gurung-community', 'गुरुङ समुदाय - Connect with Gurung diaspora', '⛰️', '#8B7355', 22, true),
('Magar Community', 'magar-community', 'मगर समुदाय - Platform for Magar community worldwide', '🎵', '#A0522D', 23, true),
('Second Generation', 'second-generation', 'Born abroad? Connect with other second-generation Nepalis', '👥', '#6A5ACD', 24, true);

-- Insert support and resource categories
INSERT INTO categories (name, slug, description, icon, color, display_order, is_topic_based) VALUES
('Immigration & Visa Help', 'immigration-visa', 'Get help with visas, citizenship, and immigration processes', '📋', '#4682B4', 30, true),
('Housing & Accommodation', 'housing-accommodation', 'Find roommates, apartments, and housing advice', '🏠', '#32CD32', 31, true),
('Language Learning', 'language-learning', 'Learn or teach Nepali, English, and other languages', '📚', '#FF69B4', 32, true),
('Mentorship', 'mentorship', 'Seek or offer mentorship in career, education, and life', '🤝', '#9370DB', 33, true),
('Emergency Support', 'emergency-support', 'Community support during crises and emergencies', '🆘', '#FF4500', 34, true);

-- Insert business and professional categories
INSERT INTO categories (name, slug, description, icon, color, display_order, is_topic_based) VALUES
('Business & Entrepreneurship', 'business-entrepreneurship', 'Discuss business ideas, startups, and entrepreneurship', '💼', '#DAA520', 40, true),
('Investing in Nepal', 'investing-nepal', 'Opportunities and discussions about investing back home', '📈', '#228B22', 41, true),
('Technology & IT', 'technology-it', 'For tech professionals and enthusiasts', '💻', '#4169E1', 42, true),
('Arts & Entertainment', 'arts-entertainment', 'Music, movies, art, and creative pursuits', '🎨', '#FF1493', 43, true);

-- Verify data insertion
SELECT COUNT(*) as total_categories FROM categories;
