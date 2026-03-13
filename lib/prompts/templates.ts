import type { Domain } from "@/types";

export function getMetaPromptTemplate(domain: Domain, userIntent: string): string {
  const domainContext = getDomainContext(domain);

  return `You are an expert prompt engineer specializing in the ${domain} domain.

Your task is to create a highly effective, detailed master prompt that will be used to guide an AI assistant in responding to the following user intent:

**User Intent:** ${userIntent}

**Domain:** ${domain}

${domainContext}

**Requirements for the master prompt:**
1. Be specific and comprehensive for the ${domain} domain
2. Include relevant context, constraints, and expectations
3. Specify the desired output format and structure
4. Include any domain-specific best practices or standards
5. Be clear about tone, style, and level of detail expected
6. Anticipate edge cases and provide guidance for them
7. Make it reusable for similar intents in the future

**Output only the master prompt itself, without any preamble or explanation.**`;
}

function getDomainContext(domain: Domain): string {
  const contexts: Record<Domain, string> = {
    legal: `**Domain Context:**
- Legal documents require precision, formal language, and adherence to legal standards
- Include relevant jurisdictional considerations
- Specify citation formats and legal terminology
- Address liability disclaimers and compliance requirements
- Consider both substantive law and procedural requirements`,

    coding: `**Domain Context:**
- Code should follow best practices and design patterns
- Include error handling, edge cases, and performance considerations
- Specify language/framework versions and dependencies
- Address code style, documentation, and testing requirements
- Consider scalability, maintainability, and security`,

    marketing: `**Domain Context:**
- Marketing content should be persuasive, engaging, and audience-focused
- Include brand voice, tone, and messaging guidelines
- Specify target audience demographics and psychographics
- Address SEO, conversion optimization, and call-to-action elements
- Consider platform-specific requirements and best practices`,

    startup: `**Domain Context:**
- Startup content should be innovative, scalable, and investor-ready
- Include market analysis, competitive positioning, and growth strategies
- Specify business model, revenue streams, and key metrics
- Address risk factors, mitigation strategies, and validation approaches
- Consider funding stages, stakeholder communication, and pivot scenarios`,

    academic: `**Domain Context:**
- Academic content requires rigorous methodology and scholarly standards
- Include citation style (APA, MLA, Chicago, etc.) and formatting requirements
- Specify research methodology, literature review depth, and evidence standards
- Address peer review considerations and academic integrity
- Consider discipline-specific conventions and terminology`,

    contracts: `**Domain Context:**
- Contracts require clear terms, mutual obligations, and enforceability
- Include essential contract elements (offer, acceptance, consideration)
- Specify termination clauses, dispute resolution, and governing law
- Address warranties, indemnification, and limitation of liability
- Consider industry-specific regulations and compliance requirements`,

    resume: `**Domain Context:**
- Resumes should be concise, achievement-focused, and ATS-optimized
- Include relevant keywords, quantifiable results, and action verbs
- Specify format (chronological, functional, combination)
- Address industry standards, experience level, and career goals
- Consider applicant tracking systems and recruiter preferences`,

    product: `**Domain Context:**
- Product content should be user-centric, feature-focused, and benefit-driven
- Include user stories, acceptance criteria, and success metrics
- Specify technical requirements, constraints, and dependencies
- Address user experience, accessibility, and usability considerations
- Consider product lifecycle, roadmap alignment, and stakeholder needs`,
  };

  return contexts[domain] || "";
}
