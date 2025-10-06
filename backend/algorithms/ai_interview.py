"""
AI Interview System with optimized question generation and scoring
Uses transformer models for intelligent assessment
"""

import json
import numpy as np
from typing import Dict, List, Tuple, Optional
from dataclasses import dataclass
from transformers import pipeline, AutoTokenizer, AutoModel
import torch
from sklearn.metrics.pairwise import cosine_similarity

@dataclass
class InterviewQuestion:
    id: str
    question: str
    category: str  # technical, behavioral, situational
    difficulty: int  # 1-5
    expected_keywords: List[str]
    scoring_criteria: Dict[str, float]

@dataclass
class InterviewResponse:
    question_id: str
    response: str
    score: float
    feedback: str
    strengths: List[str]
    improvements: List[str]

class AIInterviewSystem:
    def __init__(self):
        # Initialize lightweight models for efficiency
        self.sentiment_analyzer = pipeline(
            "sentiment-analysis", 
            model="cardiffnlp/twitter-roberta-base-sentiment-latest",
            device=0 if torch.cuda.is_available() else -1
        )
        
        self.tokenizer = AutoTokenizer.from_pretrained('sentence-transformers/all-MiniLM-L6-v2')
        self.model = AutoModel.from_pretrained('sentence-transformers/all-MiniLM-L6-v2')
        
        self.question_bank = self._initialize_question_bank()
        self.scoring_weights = {
            'technical_accuracy': 0.4,
            'communication_clarity': 0.25,
            'problem_solving': 0.2,
            'confidence': 0.15
        }
    
    def _initialize_question_bank(self) -> Dict[str, List[InterviewQuestion]]:
        """Initialize categorized question bank - O(1)"""
        return {
            'software_engineer': [
                InterviewQuestion(
                    id="se_001",
                    question="Explain the difference between REST and GraphQL APIs. When would you use each?",
                    category="technical",
                    difficulty=3,
                    expected_keywords=["REST", "GraphQL", "API", "endpoints", "query", "flexibility", "caching"],
                    scoring_criteria={"technical_accuracy": 0.6, "communication_clarity": 0.4}
                ),
                InterviewQuestion(
                    id="se_002",
                    question="Describe a challenging bug you encountered and how you debugged it.",
                    category="behavioral",
                    difficulty=2,
                    expected_keywords=["debugging", "problem-solving", "systematic", "tools", "resolution"],
                    scoring_criteria={"problem_solving": 0.5, "communication_clarity": 0.5}
                ),
                InterviewQuestion(
                    id="se_003",
                    question="How would you optimize a slow database query?",
                    category="technical",
                    difficulty=4,
                    expected_keywords=["indexing", "query optimization", "execution plan", "caching", "normalization"],
                    scoring_criteria={"technical_accuracy": 0.7, "problem_solving": 0.3}
                )
            ],
            'devops_engineer': [
                InterviewQuestion(
                    id="do_001",
                    question="Explain the CI/CD pipeline you would set up for a microservices architecture.",
                    category="technical",
                    difficulty=4,
                    expected_keywords=["CI/CD", "microservices", "pipeline", "automation", "testing", "deployment"],
                    scoring_criteria={"technical_accuracy": 0.6, "problem_solving": 0.4}
                ),
                InterviewQuestion(
                    id="do_002",
                    question="How would you handle a production outage affecting multiple services?",
                    category="situational",
                    difficulty=3,
                    expected_keywords=["incident response", "monitoring", "rollback", "communication", "postmortem"],
                    scoring_criteria={"problem_solving": 0.4, "communication_clarity": 0.6}
                )
            ],
            'product_manager': [
                InterviewQuestion(
                    id="pm_001",
                    question="How would you prioritize features when you have limited development resources?",
                    category="behavioral",
                    difficulty=3,
                    expected_keywords=["prioritization", "stakeholders", "impact", "effort", "roadmap", "metrics"],
                    scoring_criteria={"problem_solving": 0.5, "communication_clarity": 0.5}
                ),
                InterviewQuestion(
                    id="pm_002",
                    question="Describe how you would measure the success of a new feature launch.",
                    category="technical",
                    difficulty=2,
                    expected_keywords=["metrics", "KPIs", "A/B testing", "user feedback", "analytics"],
                    scoring_criteria={"technical_accuracy": 0.4, "problem_solving": 0.6}
                )
            ]
        }
    
    def _get_sentence_embedding(self, text: str) -> np.ndarray:
        """Generate sentence embeddings - O(n) where n is text length"""
        inputs = self.tokenizer(text, return_tensors='pt', truncation=True, padding=True, max_length=512)
        
        with torch.no_grad():
            outputs = self.model(**inputs)
            # Mean pooling
            embeddings = outputs.last_hidden_state.mean(dim=1)
        
        return embeddings.numpy()
    
    def _calculate_semantic_similarity(self, response: str, expected_keywords: List[str]) -> float:
        """Calculate semantic similarity using embeddings - O(k) where k is number of keywords"""
        if not expected_keywords:
            return 0.5
        
        response_embedding = self._get_sentence_embedding(response)
        keyword_embeddings = [self._get_sentence_embedding(keyword) for keyword in expected_keywords]
        
        similarities = []
        for keyword_emb in keyword_embeddings:
            similarity = cosine_similarity(response_embedding, keyword_emb)[0][0]
            similarities.append(similarity)
        
        return np.mean(similarities)
    
    def _analyze_communication_quality(self, response: str) -> Tuple[float, List[str], List[str]]:
        """Analyze communication quality - O(n)"""
        strengths = []
        improvements = []
        
        # Length analysis
        word_count = len(response.split())
        if word_count < 20:
            improvements.append("Provide more detailed explanations")
            length_score = 0.3
        elif word_count > 200:
            improvements.append("Be more concise in your responses")
            length_score = 0.7
        else:
            strengths.append("Good response length")
            length_score = 1.0
        
        # Sentiment analysis
        sentiment = self.sentiment_analyzer(response)[0]
        confidence_score = sentiment['score'] if sentiment['label'] == 'POSITIVE' else 1 - sentiment['score']
        
        if confidence_score > 0.7:
            strengths.append("Confident and positive tone")
        else:
            improvements.append("Show more confidence in your responses")
        
        # Structure analysis (simple heuristics)
        structure_score = 0.5
        if any(word in response.lower() for word in ['first', 'second', 'finally', 'however', 'therefore']):
            strengths.append("Well-structured response")
            structure_score = 1.0
        
        overall_score = (length_score * 0.4 + confidence_score * 0.4 + structure_score * 0.2)
        
        return overall_score, strengths, improvements
    
    def _score_technical_accuracy(self, response: str, question: InterviewQuestion) -> float:
        """Score technical accuracy based on keyword matching and semantic similarity"""
        # Keyword matching (exact and fuzzy)
        response_lower = response.lower()
        keyword_matches = sum(1 for keyword in question.expected_keywords 
                            if keyword.lower() in response_lower)
        keyword_score = keyword_matches / len(question.expected_keywords) if question.expected_keywords else 0.5
        
        # Semantic similarity
        semantic_score = self._calculate_semantic_similarity(response, question.expected_keywords)
        
        # Combine scores
        return (keyword_score * 0.6 + semantic_score * 0.4)
    
    def generate_interview_questions(self, job_role: str, difficulty_level: int = 3, 
                                   num_questions: int = 5) -> List[InterviewQuestion]:
        """Generate interview questions based on job role - O(k)"""
        role_key = job_role.lower().replace(' ', '_')
        available_questions = self.question_bank.get(role_key, self.question_bank['software_engineer'])
        
        # Filter by difficulty and select diverse questions
        filtered_questions = [q for q in available_questions if abs(q.difficulty - difficulty_level) <= 1]
        
        if len(filtered_questions) < num_questions:
            filtered_questions = available_questions
        
        # Ensure diversity in categories
        selected = []
        categories_used = set()
        
        # First, select one from each category
        for question in filtered_questions:
            if question.category not in categories_used and len(selected) < num_questions:
                selected.append(question)
                categories_used.add(question.category)
        
        # Fill remaining slots
        remaining = [q for q in filtered_questions if q not in selected]
        selected.extend(remaining[:num_questions - len(selected)])
        
        return selected[:num_questions]
    
    def score_interview_response(self, question: InterviewQuestion, 
                               response: str) -> InterviewResponse:
        """Score a single interview response - O(n)"""
        # Calculate component scores
        technical_score = self._score_technical_accuracy(response, question)
        communication_score, comm_strengths, comm_improvements = self._analyze_communication_quality(response)
        
        # Problem-solving score (heuristic based on response structure and depth)
        problem_solving_score = 0.5
        problem_indicators = ['approach', 'solution', 'consider', 'analyze', 'evaluate', 'implement']
        if any(indicator in response.lower() for indicator in problem_indicators):
            problem_solving_score = 0.8
        
        # Confidence score from sentiment analysis
        sentiment = self.sentiment_analyzer(response)[0]
        confidence_score = sentiment['score'] if sentiment['label'] == 'POSITIVE' else 1 - sentiment['score']
        
        # Calculate weighted final score
        final_score = (
            technical_score * self.scoring_weights['technical_accuracy'] +
            communication_score * self.scoring_weights['communication_clarity'] +
            problem_solving_score * self.scoring_weights['problem_solving'] +
            confidence_score * self.scoring_weights['confidence']
        )
        
        # Generate feedback
        strengths = comm_strengths.copy()
        improvements = comm_improvements.copy()
        
        if technical_score > 0.7:
            strengths.append("Strong technical knowledge")
        else:
            improvements.append("Review technical concepts for this role")
        
        if problem_solving_score > 0.7:
            strengths.append("Good problem-solving approach")
        else:
            improvements.append("Provide more structured problem-solving approach")
        
        feedback = f"Overall score: {final_score:.2f}. " + \
                  f"Technical accuracy: {technical_score:.2f}, " + \
                  f"Communication: {communication_score:.2f}"
        
        return InterviewResponse(
            question_id=question.id,
            response=response,
            score=final_score,
            feedback=feedback,
            strengths=strengths,
            improvements=improvements
        )
    
    def conduct_full_interview(self, candidate_id: str, job_role: str, 
                             responses: List[str]) -> Dict:
        """Conduct a complete AI interview - O(n*m) where n=questions, m=avg response length"""
        questions = self.generate_interview_questions(job_role)
        
        if len(responses) != len(questions):
            raise ValueError("Number of responses must match number of questions")
        
        interview_responses = []
        total_score = 0.0
        
        for question, response in zip(questions, responses):
            scored_response = self.score_interview_response(question, response)
            interview_responses.append(scored_response)
            total_score += scored_response.score
        
        average_score = total_score / len(questions)
        
        # Aggregate strengths and improvements
        all_strengths = []
        all_improvements = []
        
        for resp in interview_responses:
            all_strengths.extend(resp.strengths)
            all_improvements.extend(resp.improvements)
        
        # Remove duplicates while preserving order
        unique_strengths = list(dict.fromkeys(all_strengths))
        unique_improvements = list(dict.fromkeys(all_improvements))
        
        return {
            'candidate_id': candidate_id,
            'job_role': job_role,
            'overall_score': average_score,
            'individual_responses': [
                {
                    'question': q.question,
                    'response': r.response,
                    'score': r.score,
                    'feedback': r.feedback
                }
                for q, r in zip(questions, interview_responses)
            ],
            'strengths': unique_strengths[:5],  # Top 5 strengths
            'improvements': unique_improvements[:5],  # Top 5 improvements
            'recommendation': 'pass' if average_score >= 0.7 else 'fail'
        }

class MockInterviewSystem:
    """System for conducting mock interviews to help candidates improve"""
    
    def __init__(self):
        self.ai_interview = AIInterviewSystem()
        self.progress_tracker = {}
    
    def conduct_mock_interview(self, candidate_id: str, job_role: str, 
                             difficulty: int = 2) -> Dict:
        """Conduct a mock interview with easier questions"""
        questions = self.ai_interview.generate_interview_questions(job_role, difficulty, 3)
        
        # In a real implementation, this would be interactive
        # For now, we'll return the questions for the frontend to handle
        return {
            'candidate_id': candidate_id,
            'questions': [
                {
                    'id': q.id,
                    'question': q.question,
                    'category': q.category,
                    'difficulty': q.difficulty
                }
                for q in questions
            ],
            'session_id': f"mock_{candidate_id}_{len(self.progress_tracker.get(candidate_id, []))}"
        }
    
    def score_mock_interview(self, candidate_id: str, session_id: str, 
                           responses: List[str], job_role: str) -> Dict:
        """Score mock interview and track progress"""
        result = self.ai_interview.conduct_full_interview(candidate_id, job_role, responses)
        
        # Track progress
        if candidate_id not in self.progress_tracker:
            self.progress_tracker[candidate_id] = []
        
        self.progress_tracker[candidate_id].append({
            'session_id': session_id,
            'score': result['overall_score'],
            'timestamp': np.datetime64('now')
        })
        
        # Calculate improvement
        scores = [session['score'] for session in self.progress_tracker[candidate_id]]
        improvement = 0.0
        
        if len(scores) >= 2:
            improvement = scores[-1] - scores[0]
        
        result['improvement'] = improvement
        result['session_count'] = len(scores)
        
        return result