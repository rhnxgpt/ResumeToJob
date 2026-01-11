const axios = require('axios');

/**
 * Job Matcher Module
 * Handles JSearch API integration for job aggregation
 */

class JobMatcher {
    constructor() {
        this.apiKey = null;
        this.baseURL = 'https://jsearch.p.rapidapi.com';
    }

    /**
     * Initialize with RapidAPI key
     * @param {string} apiKey - RapidAPI key
     */
    initialize(apiKey) {
        if (!apiKey) {
            throw new Error('RapidAPI key is required');
        }
        this.apiKey = apiKey;
    }

    /**
     * Search for jobs based on queries
     * @param {Array<string>} queries - Job search queries
     * @param {Object} options - Search options (location, experience, etc.)
     * @returns {Promise<Array>} Job listings
     */
    async searchJobs(queries, options = {}) {
        if (!this.apiKey) {
            throw new Error('Job Matcher not initialized. Call initialize() first.');
        }

        try {
            // Search for each query and combine results
            const jobPromises = queries.map(query => this.searchByQuery(query, options));
            const results = await Promise.all(jobPromises);

            // Combine and deduplicate jobs
            const allJobs = results.flat();
            const uniqueJobs = this.deduplicateJobs(allJobs);

            // Limit to top 20 jobs
            return uniqueJobs.slice(0, 20);
        } catch (error) {
            console.error('Job search error:', error);
            throw new Error('Failed to fetch jobs from JSearch API');
        }
    }

    /**
     * Search jobs by single query
     * @param {string} query - Search query
     * @param {Object} options - Search options
     * @returns {Promise<Array>} Job listings
     */
    async searchByQuery(query, options = {}) {
        try {
            const params = {
                query,
                page: '1',
                num_pages: '1',
                date_posted: options.datePosted || 'all',
                ...options
            };

            const response = await axios.get(`${this.baseURL}/search`, {
                params,
                headers: {
                    'X-RapidAPI-Key': this.apiKey,
                    'X-RapidAPI-Host': 'jsearch.p.rapidapi.com'
                }
            });

            if (response.data && response.data.data) {
                return response.data.data.map(job => this.normalizeJob(job));
            }

            return [];
        } catch (error) {
            console.error(`Error searching for "${query}":`, error.message);
            // Return empty array on error to not break other searches
            return [];
        }
    }

    /**
     * Normalize job data to standard format
     * @param {Object} job - Raw job data from API
     * @returns {Object} Normalized job data
     */
    normalizeJob(job) {
        return {
            id: job.job_id || this.generateId(job),
            title: job.job_title || 'Unknown Title',
            company: job.employer_name || 'Unknown Company',
            location: this.formatLocation(job),
            jobType: this.determineJobType(job),
            experienceRequired: job.job_required_experience?.required_experience_in_months
                ? this.formatExperience(job.job_required_experience.required_experience_in_months)
                : 'Not specified',
            skills: this.extractSkills(job),
            applyLink: job.job_apply_link || job.job_google_link || '#',
            description: job.job_description || '',
            postedDate: job.job_posted_at_datetime_utc || null,
            salary: this.formatSalary(job),
            remote: job.job_is_remote || false
        };
    }

    /**
     * Format location from job data
     * @param {Object} job - Job data
     * @returns {string} Formatted location
     */
    formatLocation(job) {
        if (job.job_is_remote) {
            return 'Remote';
        }
        const parts = [job.job_city, job.job_state, job.job_country].filter(Boolean);
        return parts.length > 0 ? parts.join(', ') : 'Location not specified';
    }

    /**
     * Determine job type (Remote/Onsite/Hybrid)
     * @param {Object} job - Job data
     * @returns {string} Job type
     */
    determineJobType(job) {
        if (job.job_is_remote) return 'Remote';

        const description = (job.job_description || '').toLowerCase();
        if (description.includes('hybrid')) return 'Hybrid';

        return 'Onsite';
    }

    /**
     * Format experience in months to readable format
     * @param {number} months - Months of experience
     * @returns {string} Formatted experience
     */
    formatExperience(months) {
        if (months < 12) return `${months} months`;
        const years = Math.floor(months / 12);
        const remainingMonths = months % 12;
        if (remainingMonths === 0) return `${years} year${years > 1 ? 's' : ''}`;
        return `${years}+ years`;
    }

    /**
     * Extract skills from job data
     * @param {Object} job - Job data
     * @returns {Array<string>} Skills
     */
    extractSkills(job) {
        const skills = [];

        // From highlights
        if (job.job_highlights?.Qualifications) {
            skills.push(...this.extractSkillsFromText(job.job_highlights.Qualifications.join(' ')));
        }

        // From description (limited to avoid too many)
        if (job.job_description) {
            const descSkills = this.extractSkillsFromText(job.job_description);
            skills.push(...descSkills.slice(0, 5));
        }

        return [...new Set(skills)].slice(0, 8); // Max 8 skills, no duplicates
    }

    /**
     * Extract skills from text using common keywords
     * @param {string} text - Text to extract from
     * @returns {Array<string>} Extracted skills
     */
    extractSkillsFromText(text) {
        const commonSkills = [
            'JavaScript', 'Python', 'Java', 'C++', 'React', 'Angular', 'Vue',
            'Node.js', 'Express', 'Django', 'Flask', 'Spring', 'SQL', 'MongoDB',
            'PostgreSQL', 'AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes',
            'Git', 'Agile', 'Scrum', 'REST', 'API', 'GraphQL', 'TypeScript',
            'HTML', 'CSS', 'Machine Learning', 'Data Science', 'Analytics'
        ];

        const found = [];
        const lowerText = text.toLowerCase();

        commonSkills.forEach(skill => {
            if (lowerText.includes(skill.toLowerCase())) {
                found.push(skill);
            }
        });

        return found;
    }

    /**
     * Format salary information
     * @param {Object} job - Job data
     * @returns {string|null} Formatted salary
     */
    formatSalary(job) {
        if (job.job_min_salary && job.job_max_salary) {
            return `$${this.formatNumber(job.job_min_salary)} - $${this.formatNumber(job.job_max_salary)}`;
        } else if (job.job_salary_period) {
            return job.job_salary_period;
        }
        return null;
    }

    /**
     * Format number with commas
     * @param {number} num - Number to format
     * @returns {string} Formatted number
     */
    formatNumber(num) {
        return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }

    /**
     * Deduplicate jobs based on title and company
     * @param {Array} jobs - Job listings
     * @returns {Array} Deduplicated jobs
     */
    deduplicateJobs(jobs) {
        const seen = new Set();
        return jobs.filter(job => {
            const key = `${job.title.toLowerCase()}-${job.company.toLowerCase()}`;
            if (seen.has(key)) {
                return false;
            }
            seen.add(key);
            return true;
        });
    }

    /**
     * Generate ID from job data
     * @param {Object} job - Job data
     * @returns {string} Generated ID
     */
    generateId(job) {
        const str = `${job.job_title}-${job.employer_name}-${Date.now()}`;
        return Buffer.from(str).toString('base64').substring(0, 16);
    }
}

module.exports = new JobMatcher();
