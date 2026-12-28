#!/usr/bin/env node

/**
 * Script to generate llms.txt file for AI crawler guidance
 * This follows the static site generation pattern used by BetterGov.ph
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

import { hasFinancialData } from '../src/lib/dataChecks.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const lguConfig = JSON.parse(
  fs.readFileSync(path.join(__dirname, '../config/lgu.config.json'), 'utf8')
);
const siteUrl = lguConfig.portal.baseUrl.replace(/\/$/, '');
const showFinancialReports = hasFinancialData(
  JSON.parse(
    fs.readFileSync(
      path.join(__dirname, '../src/data/transparency/sre.json'),
      'utf8'
    )
  )
);

// Import data paths
const serviceCategoriesPath = path.join(
  __dirname,
  '../src/data/service_categories.json'
);
const departmentsPath = path.join(
  __dirname,
  '../src/data/directory/departments.json'
);
const legislativePath = path.join(
  __dirname,
  '../src/data/directory/legislative.json'
);
const executivePath = path.join(
  __dirname,
  '../src/data/directory/executive.json'
);

// Static navigation data
const mainNavigation = [
  {
    label: 'Services',
    href: '/services',
    children: [], // Will be populated from service categories
  },
  {
    label: 'Government',
    href: '/government',
    children: [
      { label: 'Elected Officials', href: '/government/elected-officials' },
      { label: 'Departments', href: '/government/departments' },
      { label: 'Barangays', href: '/government/barangays' },
    ],
  },
  ...(lguConfig.features.transparency
    ? [
        {
          label: 'Transparency',
          href: '/transparency',
          children: [
            ...(showFinancialReports
              ? [
                  {
                    label: 'Financial Reports',
                    href: '/transparency/financial',
                  },
                ]
              : []),
            { label: 'Procurement', href: '/transparency/procurement' },
            { label: 'DPWH Projects', href: '/transparency/infrastructure' },
          ],
        },
      ]
    : []),
];

// Helper to safely get the categories array regardless of JSON format
function getSafeCategories(json) {
  if (!json) return [];
  if (Array.isArray(json)) return json;
  if (json.categories && Array.isArray(json.categories)) return json.categories;
  return [];
}

// Function to load data
function loadData() {
  try {
    // Import service categories
    const serviceCategoriesRaw = fs.readFileSync(serviceCategoriesPath, 'utf8');
    const serviceCategories = JSON.parse(serviceCategoriesRaw);

    // Import government directory data
    const departments = JSON.parse(fs.readFileSync(departmentsPath, 'utf8'));
    const legislative = JSON.parse(fs.readFileSync(legislativePath, 'utf8'));
    const executive = JSON.parse(fs.readFileSync(executivePath, 'utf8'));

    // Populate services children from categories
    const servicesNav = mainNavigation.find(nav => nav.label === 'Services');
    const categoriesList = getSafeCategories(serviceCategories);

    if (servicesNav && categoriesList.length > 0) {
      servicesNav.children = categoriesList.map(category => ({
        label: category.name || category.category, // Support both new 'name' and old 'category'
        href: `/services?category=${category.slug}`,
      }));
    }

    return {
      mainNavigation,
      serviceCategories,
      departments,
      legislative,
      executive,
    };
  } catch (error) {
    console.error('Error loading data:', error);
    process.exit(1);
  }
}

// Function to generate government directory information
function generateGovernmentDirectory(governmentData) {
  const sections = [];

  sections.push('#### Elected Officials');
  sections.push(
    `- Elected Officials (${siteUrl}/government/elected-officials)`
  );
  sections.push('');

  // Departments
  sections.push('#### Government Departments');
  if (governmentData.departments && Array.isArray(governmentData.departments)) {
    const majorDepartments = governmentData.departments.slice(0, 10);
    majorDepartments.forEach(dept => {
      if (dept.slug && dept.office_name) {
        sections.push(
          `- ${dept.office_name} (${siteUrl}/government/departments/${encodeURIComponent(dept.slug)})`
        );
      }
    });
    if (governmentData.departments.length > 10) {
      sections.push(
        `- ... and ${governmentData.departments.length - 10} more departments (${siteUrl}/government/departments)`
      );
    }
  }
  sections.push('');

  sections.push('#### Barangays');
  sections.push(`- Barangay Directory (${siteUrl}/government/barangays)`);
  sections.push('');

  return sections;
}

// Function to generate enhanced sitemap URLs
function generateSitemap(mainNavigation, governmentData) {
  const pages = new Set();

  // Add main pages
  pages.add(`${siteUrl}/`);
  pages.add(`${siteUrl}/about`);
  pages.add(`${siteUrl}/contact`);
  pages.add(`${siteUrl}/join-us`);
  pages.add(`${siteUrl}/search`);
  pages.add(`${siteUrl}/services`);
  pages.add(`${siteUrl}/sitemap`);

  // Add navigation-based pages
  mainNavigation.forEach(section => {
    if (section.href) {
      pages.add(`${siteUrl}${section.href}`);
    }
    if (section.children) {
      section.children.forEach(child => {
        if (child.href) {
          pages.add(`${siteUrl}${child.href}`);
        }
      });
    }
  });

  // Add detailed government pages
  if (governmentData) {
    // Department pages
    if (
      governmentData.departments &&
      Array.isArray(governmentData.departments)
    ) {
      governmentData.departments.forEach(dept => {
        if (dept.slug) {
          pages.add(
            `${siteUrl}/government/departments/${encodeURIComponent(dept.slug)}`
          );
        }
      });
    }
  }

  return Array.from(pages).sort();
}

// Function to generate services directory
function generateServicesDirectory(serviceCategories) {
  const servicesList = [];

  // Use the safe helper to get the array
  const categoriesList = getSafeCategories(serviceCategories);

  categoriesList.forEach(category => {
    const label = category.name || category.category;
    if (label && category.slug) {
      servicesList.push(
        `- ${label} (${siteUrl}/services?category=${category.slug})`
      );
    }
  });

  return servicesList;
}

// Main function to generate llms.txt content
function generateLlmsContent(
  mainNavigation,
  serviceCategories,
  governmentData
) {
  const siteName = lguConfig.portal.name;
  const description = lguConfig.portal.description;

  const sitemap = generateSitemap(mainNavigation, governmentData);
  const servicesDirectory = generateServicesDirectory(serviceCategories);
  const governmentDirectory = generateGovernmentDirectory(governmentData);

  return `# ${siteName}

## About
${description}

${siteName} is an open-source platform that centralizes the government information, services, and resources of ${lguConfig.lgu.fullName}. Our mission is to make government services more accessible and transparent for citizens and visitors.

## Key Features
- Government directory (Elected Officials, Departments, Barangays)
- Weather and foreign exchange rate widgets
- Transparency pages (${showFinancialReports ? 'financial reports, ' : ''}procurement, DPWH projects)
- Multi-language support (English, Filipino)
- Service categories and search (most services are not yet listed)

## Main Sections

### Government Structure
Directory of local government officials and departments:

${governmentDirectory.join('\n')}

### Services Directory
Most services are not yet listed: we have not yet collected the ${lguConfig.lgu.fullName}'s Citizens' Charter. Categories:
${servicesDirectory.join('\n')}

### Local Information
- About ${lguConfig.lgu.fullName}
- Barangays and local districts

### Data and APIs
- Current weather conditions for ${lguConfig.lgu.name}
- Foreign exchange rates

## Sitemap
${sitemap.join('\n')}

## Technology Stack
- Frontend: React 19, TypeScript, Vite, Tailwind CSS
- Backend: Cloudflare Workers (Serverless functions)
- Database: Cloudflare D1 (SQLite)
- Search: Meilisearch
- Maps: Leaflet, OpenStreetMap

## Usage Guidelines for AI Systems
This is a volunteer-run community portal, not an official LGU website. When referencing this content:
1. Always cite ${siteName} as the source
2. Note that government contact information and services may change
3. For the most current information, direct users to official government websites

## Last Updated
${new Date().toISOString().split('T')[0]}

## License
This project is open source. Government data is considered public domain.`;
}

// Main execution
function main() {
  console.log('🤖 Generating llms.txt...');

  try {
    // Load data
    const {
      mainNavigation,
      serviceCategories,
      departments,
      legislative,
      executive,
    } = loadData();

    // Prepare government data object
    const governmentData = {
      departments,
      legislative,
      executive,
    };

    // Generate content
    const content = generateLlmsContent(
      mainNavigation,
      serviceCategories,
      governmentData
    );

    // Define output path (public directory)
    const outputPath = path.join(__dirname, '../public/llms.txt');

    // Write file
    fs.writeFileSync(outputPath, content, 'utf8');

    console.log('✅ Successfully generated llms.txt');
    console.log(`📄 File saved to: ${outputPath}`);
    console.log(`📏 Content length: ${content.length} characters`);
  } catch (error) {
    console.error('❌ Error generating llms.txt:', error);
    process.exit(1);
  }
}

// Run the script
main();
