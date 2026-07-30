"""
AI service for generating personalized neighborhood explanations using OpenAI API.
The AI ONLY explains backend-calculated results. It never generates, estimates,
or invents any score or statistic.
"""
import os
from openai import AsyncOpenAI

_client = None

def get_client() -> AsyncOpenAI:
    global _client
    if _client is None:
        _client = AsyncOpenAI(api_key=os.getenv("OPENAI_API_KEY", "sk-placeholder"))
    return _client

async def generate_personalized_insight(
    neighborhood_name: str,
    personalized_score: float,
    priorities: list[str],
    factor_breakdown: dict,
    strongest_factors: list[str],
    weakest_factors: list[str],
) -> str:
    """
    Generate an AI-powered personalized explanation of the neighborhood score.

    The AI explains:
    - Why the personalized score resulted from the chosen priorities
    - Which priorities influenced the score most
    - Important trade-offs
    - Who this neighborhood is best suited for
    - Practical observations

    The AI NEVER:
    - Generates numbers or scores
    - Invents statistics
    - Calculates values
    - Hallucinates information
    """

    # Format the factor breakdown for the prompt
    factor_details = []
    for factor, score in factor_breakdown.items():
        strength = 'Excellent' if score >= 80 else 'Great' if score >= 70 else 'Good' if score >= 60 else 'Moderate' if score >= 50 else 'Needs Improvement'
        factor_details.append(f"- {factor}: {strength}")

    priorities_str = '\n'.join([f"{i+1}. {p}" for i, p in enumerate(priorities)])
    strongest_str = '\n'.join([f"- {f}" for f in strongest_factors])
    weakest_str = '\n'.join([f"- {f}" for f in weakest_factors])

    prompt = f"""
You are a neighborhood analyst. Explain a personalized neighborhood score based on ONLY the provided data.

NEIGHBORHOOD: {neighborhood_name}
PERSONALIZED SCORE: {personalized_score}/100

USER'S TOP 5 PRIORITIES (in order of importance):
{priorities_str}

DETAILED FACTOR SCORES:
{chr(10).join(factor_details)}

STRONGEST FACTORS FOR THIS USER:
{strongest_str}

WEAKEST FACTORS FOR THIS USER:
{weakest_str}

Generate a 150-200 word explanation that:
1. Explains how this neighborhood aligns with the user's stated priorities
2. Discusses why the strongest factors matter for their needs
3. Acknowledges the trade-offs (weakest factors)
4. Suggests what type of person/lifestyle would thrive here
5. Provides practical observations

IMPORTANT CONSTRAINTS - YOU MUST FOLLOW THESE STRICTLY:
- You MUST ONLY explain the provided data above
- Do NOT invent ANY numbers, percentages, or statistics
- Do NOT make ANY claims about specific scores or rankings not shown above
- Do NOT estimate hidden factors or data sources
- Do NOT calculate or derive new values from the provided data
- Do NOT generate new scores or modify backend values
- Focus only on interpretation and practical insights using ONLY the provided numbers
- Keep the tone helpful and balanced
"""

    try:
        response = await get_client().chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[
                {
                    "role": "system",
                    "content": "You are a neighborhood analyst who explains data-driven insights. You never generate statistics or scores—only explain provided data.",
                },
                {"role": "user", "content": prompt},
            ],
            max_tokens=300,
            temperature=0.7,
        )
        return response.choices[0].message.content or "Unable to generate insight."
    except Exception as e:
        return f"Unable to generate insight: {str(e)}"

async def generate_neighborhood_summary(
    neighborhood_name: str,
    overall_score: float,
    scores: dict,
    profile: str,
) -> str:
    """
    Generate an AI-powered summary of a neighborhood for a specific profile.
    """
    prompt = f"""
    Generate a concise 2-3 sentence summary of the neighborhood '{neighborhood_name}'
    for a {profile}. Use the following scores:
    - Overall: {overall_score}/100
    - Safety: {scores.get('safety_score', 0)}/100
    - Connectivity: {scores.get('connectivity_score', 0)}/100
    - Healthcare: {scores.get('healthcare_score', 0)}/100
    - Education: {scores.get('education_score', 0)}/100
    - Environment: {scores.get('environment_score', 0)}/100
    - Infrastructure: {scores.get('infrastructure_score', 0)}/100

    Focus on why this neighborhood is or isn't suitable for a {profile}.
    """

    try:
        response = await get_client().chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[
                {"role": "system", "content": "You are a helpful neighborhood analyst."},
                {"role": "user", "content": prompt},
            ],
            max_tokens=150,
            temperature=0.7,
        )
        return response.choices[0].message.content
    except Exception as e:
        return f"Unable to generate summary: {str(e)}"
