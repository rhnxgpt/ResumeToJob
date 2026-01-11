const pdf = require('pdf-parse');
const mammoth = require('mammoth');
const fs = require('fs').promises;

/**
 * Resume Parser Module
 * Handles PDF and DOCX resume parsing and text extraction
 */

class ResumeParser {
    /**
     * Parse resume from file buffer
     * @param {Buffer} fileBuffer - File buffer
     * @param {string} mimeType - MIME type of the file
     * @returns {Promise<Object>} Parsed resume data
     */
    async parse(fileBuffer, mimeType) {
        try {
            let text = '';

            if (mimeType === 'application/pdf') {
                text = await this.parsePDF(fileBuffer);
            } else if (
                mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
            ) {
                text = await this.parseDOCX(fileBuffer);
            } else {
                throw new Error('Unsupported file format. Please upload PDF or DOCX.');
            }

            // Normalize and clean text
            const cleanedText = this.normalizeText(text);

            // Extract structured data
            const structuredData = this.extractStructuredData(cleanedText);

            return {
                rawText: cleanedText,
                ...structuredData,
                success: true
            };
        } catch (error) {
            console.error('Resume parsing error:', error);
            throw error;
        }
    }

    /**
     * Parse PDF file
     * @param {Buffer} buffer - PDF file buffer
     * @returns {Promise<string>} Extracted text
     */
    async parsePDF(buffer) {
        try {
            const data = await pdf(buffer);
            return data.text;
        } catch (error) {
            console.error('PDF parsing error:', error);
            throw new Error('Failed to parse PDF file');
        }
    }

    /**
     * Parse DOCX file
     * @param {Buffer} buffer - DOCX file buffer
     * @returns {Promise<string>} Extracted text
     */
    async parseDOCX(buffer) {
        try {
            const result = await mammoth.extractRawText({ buffer });
            return result.value;
        } catch (error) {
            console.error('DOCX parsing error:', error);
            throw new Error('Failed to parse DOCX file');
        }
    }

    /**
     * Normalize and clean extracted text
     * @param {string} text - Raw text
     * @returns {string} Cleaned text
     */
    normalizeText(text) {
        return text
            .replace(/\r\n/g, '\n') // Normalize line breaks
            .replace(/\n{3,}/g, '\n\n') // Remove excessive line breaks
            .replace(/\t/g, ' ') // Replace tabs with spaces
            .replace(/  +/g, ' ') // Remove multiple spaces
            .trim();
    }

    /**
     * Extract structured data from resume text
     * @param {string} text - Cleaned resume text
     * @returns {Object} Structured data
     */
    extractStructuredData(text) {
        const data = {
            name: this.extractName(text),
            email: this.extractEmail(text),
            phone: this.extractPhone(text),
            skills: this.extractSkills(text),
            experience: this.extractExperience(text)
        };

        return data;
    }

    /**
     * Extract name from resume (basic heuristic)
     * @param {string} text - Resume text
     * @returns {string|null} Extracted name
     */
    extractName(text) {
        // Try to get first line (often contains name)
        const lines = text.split('\n').filter(line => line.trim());
        if (lines.length > 0) {
            const firstLine = lines[0].trim();
            // Simple validation: 2-4 words, each capitalized
            const words = firstLine.split(' ');
            if (words.length >= 2 && words.length <= 4) {
                const isName = words.every(word => /^[A-Z][a-z]+/.test(word));
                if (isName) return firstLine;
            }
        }
        return null;
    }

    /**
     * Extract email from resume
     * @param {string} text - Resume text
     * @returns {string|null} Extracted email
     */
    extractEmail(text) {
        const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/;
        const match = text.match(emailRegex);
        return match ? match[0] : null;
    }

    /**
     * Extract phone number from resume
     * @param {string} text - Resume text
     * @returns {string|null} Extracted phone
     */
    extractPhone(text) {
        const phoneRegex = /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/;
        const match = text.match(phoneRegex);
        return match ? match[0] : null;
    }

    /**
     * Extract skills from resume (basic keyword extraction)
     * @param {string} text - Resume text
     * @returns {Array<string>} Extracted skills
     */
    extractSkills(text) {
        const skills = [];
        const skillKeywords = [
            'javascript', 'python', 'java', 'c++', 'react', 'angular', 'vue',
            'node', 'express', 'django', 'flask', 'spring', 'sql', 'mongodb',
            'postgresql', 'aws', 'azure', 'gcp', 'docker', 'kubernetes',
            'git', 'agile', 'scrum', 'rest', 'api', 'graphql', 'typescript',
            'html', 'css', 'sass', 'webpack', 'babel', 'redis', 'kafka',
            'tensorflow', 'pytorch', 'machine learning', 'deep learning',
            'data science', 'analytics', 'tableau', 'power bi'
        ];

        const lowerText = text.toLowerCase();
        skillKeywords.forEach(skill => {
            if (lowerText.includes(skill)) {
                skills.push(skill);
            }
        });

        return [...new Set(skills)]; // Remove duplicates
    }

    /**
     * Extract years of experience (heuristic)
     * @param {string} text - Resume text
     * @returns {string|null} Extracted experience
     */
    extractExperience(text) {
        const expRegex = /(\d+)\+?\s*(years?|yrs?)\s*(of\s*)?(experience|exp)/i;
        const match = text.match(expRegex);
        return match ? match[0] : null;
    }
}

module.exports = new ResumeParser();
