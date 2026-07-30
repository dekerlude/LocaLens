"""
AI service for generating personalized neighborhood explanations using Google Gemini API.
The AI ONLY explains backend-calculated results. It never generates, estimates,
or invents any score or statistic.
"""
import os
import google.generativeai as genai

api_key = os.getenv("GEMINI_API_KEY")
if api_key:
    genai.configure(api_key=api_key)
    client = genai.GenerativeModel('gemini-2.0-flash')
else:
    client = None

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
    import logging
    logger = logging.getLogger(__name__)

    # Format the factor breakdown for the prompt
    factor_details = []
    for factor, score in factor_breakdown.items():
        strength = (
            'Excellent' if score >= 80
            else 'Great' if score >= 70
            else 'Good' if score >= 60
            else 'Moderate' if score >= 50
            else 'Needs Improvement'
        )
        factor_details.append(f"- {factor}: {score}/100 ({strength})")

    priorities_str = '\n'.join([f"{i+1}. {p}" for i, p in enumerate(priorities)])
    strongest_str = '\n'.join([f"- {f}" for f in strongest_factors])
    weakest_str = '\n'.join([f"- {f}" for f in weakest_factors])

    prompt = f"""You are a neighborhood analyst. Explain a personalized neighborhood score based on ONLY the provided data.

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

Generate a 150-300 word explanation that:
1. Explains how this neighborhood aligns with the user's stated priorities
2. Discusses why the strongest factors matter for their needs
3. Acknowledges the trade-offs (weakest factors)
4. Suggests what type of person/lifestyle would thrive here
5. Provides practical observations

CONSTRAINTS (MUST FOLLOW STRICTLY):
- You MUST ONLY explain the provided data above
- Do NOT invent ANY numbers, percentages, or statistics
- Do NOT make ANY claims about specific scores or rankings not shown above
- Do NOT estimate hidden factors or data sources
- Do NOT calculate or derive new values from the provided data
- Do NOT generate new scores or modify backend values
- Focus only on interpretation and practical insights using ONLY the provided numbers
- Keep the tone helpful, balanced, and practical"""

    try:
        if not client:
            logger.warning("Gemini API key not configured, using fallback response")
            # Generate a thoughtful fallback response without API
            return generate_fallback_insight(
                neighborhood_name=neighborhood_name,
                personalized_score=personalized_score,
                priorities=priorities,
                strongest_factors=strongest_factors,
                weakest_factors=weakest_factors,
            )

        response = client.generate_content(prompt)
        return response.text or "Unable to generate insight."
    except Exception as e:
        logger.error(f"Gemini API error: {str(e)}", exc_info=True)
        # Fallback to template-based response
        return generate_fallback_insight(
            neighborhood_name=neighborhood_name,
            personalized_score=personalized_score,
            priorities=priorities,
            strongest_factors=strongest_factors,
            weakest_factors=weakest_factors,
        )


def generate_fallback_insight(
    neighborhood_name: str,
    personalized_score: float,
    priorities: list[str],
    strongest_factors: list[str],
    weakest_factors: list[str],
) -> str:
    """Generate a meaningful insight using template when AI API is unavailable."""

    score_description = (
        "an excellent" if personalized_score >= 80
        else "a great" if personalized_score >= 70
        else "a good" if personalized_score >= 60
        else "a moderate" if personalized_score >= 50
        else "a developing"
    )

    priorities_text = ", ".join(priorities[:3])
    if len(priorities) > 3:
        priorities_text += f", and {priorities[3]}"

    strongest_text = ", ".join(strongest_factors)
    weakest_text = ", ".join(weakest_factors)

    insights = f"""{neighborhood_name} represents {score_description} match for your lifestyle priorities, scoring {personalized_score}/100 based on your focus on {priorities_text}.

What makes this neighborhood work for you: The area excels in {strongest_text}, which directly support your stated priorities. These factors create a strong foundation for your quality of life and day-to-day satisfaction.

Areas requiring consideration: While {weakest_text} may need attention, the trade-offs could be worthwhile depending on how flexible you are with these particular needs. Many residents find alternative solutions or discover these areas matter less than anticipated.

This neighborhood suits professionals and families who value the strengths outlined above and are willing to work around the weaker areas. The personalized score reflects that you'll likely find what matters most to you here."""

    return insights

async def generate_neighborhood_summary(
    neighborhood_name: str,
    overall_score: float,
    scores: dict,
    profile: str,
) -> str:
    """
    Generate an AI-powered summary of a neighborhood for a specific profile.
    """
    import logging
    logger = logging.getLogger(__name__)

    prompt = f"""Generate a concise 2-3 sentence summary of the neighborhood '{neighborhood_name}' for a {profile}. Use the following scores:
- Overall: {overall_score}/100
- Safety: {scores.get('safety_score', 0)}/100
- Connectivity: {scores.get('connectivity_score', 0)}/100
- Healthcare: {scores.get('healthcare_score', 0)}/100
- Education: {scores.get('education_score', 0)}/100
- Environment: {scores.get('environment_score', 0)}/100
- Infrastructure: {scores.get('infrastructure_score', 0)}/100

Focus on why this neighborhood is or isn't suitable for a {profile}."""

    try:
        if not client:
            logger.warning("Gemini API key not configured, using fallback response")
            return f"Unable to generate summary for {profile}."

        response = client.generate_content(prompt)
        return response.text or "Unable to generate summary."
    except Exception as e:
        logger.error(f"Gemini API error in generate_neighborhood_summary: {str(e)}", exc_info=True)
        return f"Unable to generate summary: {str(e)}"
