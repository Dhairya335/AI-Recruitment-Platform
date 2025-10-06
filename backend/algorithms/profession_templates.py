"""
Profession-specific job templates for ATS analysis
"""

PROFESSION_TEMPLATES = {
    'software_engineer': {
        'title': 'Software Engineer',
        'description': 'Develop and maintain software applications using modern programming languages and frameworks',
        'requirements': [
            {'skill': 'Python', 'weight': 9, 'required': True},
            {'skill': 'JavaScript', 'weight': 8, 'required': True},
            {'skill': 'React', 'weight': 7, 'required': False},
            {'skill': 'SQL', 'weight': 6, 'required': False},
            {'skill': 'Git', 'weight': 5, 'required': False}
        ]
    },
    'devops_engineer': {
        'title': 'DevOps Engineer',
        'description': 'Manage cloud infrastructure, CI/CD pipelines, and automation tools',
        'requirements': [
            {'skill': 'AWS', 'weight': 9, 'required': True},
            {'skill': 'Docker', 'weight': 8, 'required': True},
            {'skill': 'Kubernetes', 'weight': 8, 'required': False},
            {'skill': 'Jenkins', 'weight': 7, 'required': False},
            {'skill': 'Terraform', 'weight': 7, 'required': False},
            {'skill': 'Linux', 'weight': 6, 'required': False}
        ]
    },
    'data_scientist': {
        'title': 'Data Scientist',
        'description': 'Analyze data, build machine learning models, and derive insights',
        'requirements': [
            {'skill': 'Python', 'weight': 9, 'required': True},
            {'skill': 'Machine Learning', 'weight': 9, 'required': True},
            {'skill': 'SQL', 'weight': 8, 'required': True},
            {'skill': 'Statistics', 'weight': 7, 'required': False},
            {'skill': 'TensorFlow', 'weight': 6, 'required': False}
        ]
    },
    'cybersecurity_analyst': {
        'title': 'Cybersecurity Analyst',
        'description': 'Monitor and protect systems from security threats',
        'requirements': [
            {'skill': 'Security Analysis', 'weight': 9, 'required': True},
            {'skill': 'Network Security', 'weight': 8, 'required': True},
            {'skill': 'Incident Response', 'weight': 7, 'required': False},
            {'skill': 'SIEM', 'weight': 6, 'required': False},
            {'skill': 'Penetration Testing', 'weight': 5, 'required': False}
        ]
    },
    'data_engineer': {
        'title': 'Data Engineer',
        'description': 'Build and maintain data pipelines and infrastructure',
        'requirements': [
            {'skill': 'Python', 'weight': 9, 'required': True},
            {'skill': 'SQL', 'weight': 9, 'required': True},
            {'skill': 'Apache Spark', 'weight': 8, 'required': False},
            {'skill': 'AWS', 'weight': 7, 'required': False},
            {'skill': 'ETL', 'weight': 6, 'required': False}
        ]
    },
    'product_manager': {
        'title': 'Product Manager',
        'description': 'Define product strategy and manage product development lifecycle',
        'requirements': [
            {'skill': 'Product Strategy', 'weight': 9, 'required': True},
            {'skill': 'Analytics', 'weight': 8, 'required': True},
            {'skill': 'Agile', 'weight': 7, 'required': False},
            {'skill': 'User Research', 'weight': 6, 'required': False},
            {'skill': 'SQL', 'weight': 5, 'required': False}
        ]
    }
}