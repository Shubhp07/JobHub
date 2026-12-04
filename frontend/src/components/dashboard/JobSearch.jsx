import React, { useState } from 'react';
import { 
  Search, 
  MapPin, 
  Filter, 
  Bookmark, 
  Clock, 
  DollarSign, 
  Star,
  Building,
  Users
} from 'lucide-react';

const JobSearch = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [location, setLocation] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const jobs = [
    {
      id: 1,
      title: 'Senior React Developer',
      company: 'TechFlow Solutions',
      location: 'San Francisco, CA',
      type: 'Full-time',
      salary: '$120k - $150k',
      posted: '2 days ago',
      logo: 'https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=60&h=60&fit=crop',
      tags: ['React', 'TypeScript', 'Node.js'],
      description: 'We are looking for a Senior React Developer to join our growing team...',
      match: '95%',
      applicants: '12 applicants'
    },
    {
      id: 2,
      title: 'Frontend Engineer',
      company: 'StartupXYZ',
      location: 'Remote',
      type: 'Full-time',
      salary: '$100k - $130k',
      posted: '1 day ago',
      logo: 'https://images.pexels.com/photos/3184338/pexels-photo-3184338.jpeg?auto=compress&cs=tinysrgb&w=60&h=60&fit=crop',
      tags: ['Vue.js', 'JavaScript', 'CSS'],
      description: 'Join our innovative team as a Frontend Engineer and help build...',
      match: '88%',
      applicants: '8 applicants'
    },
    {
      id: 3,
      title: 'Full Stack Developer',
      company: 'Digital Innovations',
      location: 'New York, NY',
      type: 'Contract',
      salary: '$80 - $100/hr',
      posted: '3 days ago',
      logo: 'https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg?auto=compress&cs=tinysrgb&w=60&h=60&fit=crop',
      tags: ['React', 'Python', 'AWS'],
      description: 'We need a Full Stack Developer for a 6-month contract project...',
      match: '82%',
      applicants: '15 applicants'
    },
    {
      id: 4,
      title: 'JavaScript Developer',
      company: 'WebCraft Agency',
      location: 'Austin, TX',
      type: 'Full-time',
      salary: '$90k - $110k',
      posted: '5 days ago',
      logo: 'https://images.pexels.com/photos/3184360/pexels-photo-3184360.jpeg?auto=compress&cs=tinysrgb&w=60&h=60&fit=crop',
      tags: ['JavaScript', 'React', 'MongoDB'],
      description: 'Looking for a passionate JavaScript Developer to work on...',
      match: '79%',
      applicants: '22 applicants'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-on-surface">Job Search</h1>
          <p className="text-on-surface-variant">Find your next opportunity</p>
        </div>
        <div className="text-sm text-on-surface-variant">
          Showing {jobs.length} of 1,247 jobs
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-surface-bright rounded-xl border border-line p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-on-surface-variant h-5 w-5" />
            <input
              type="text"
              placeholder="Job title, keywords, or company"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-line bg-surface text-on-surface placeholder-on-surface-variant rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
            />
          </div>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-on-surface-variant h-5 w-5" />
            <input
              type="text"
              placeholder="Location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-line bg-surface text-on-surface placeholder-on-surface-variant rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
            />
          </div>
          <div className="flex space-x-2">
            <button className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors flex items-center justify-center">
              <Search className="h-5 w-5 mr-2" />
              Search
            </button>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="px-4 py-3 border border-line text-on-surface rounded-lg hover:bg-surface-variant transition-colors"
            >
              <Filter className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Filters */}
        {showFilters && (
          <div className="mt-6 pt-6 border-t border-line">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-on-surface-variant mb-2">Job Type</label>
                <select className="w-full px-3 py-2 border border-line bg-surface text-on-surface rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none">
                  <option>All Types</option>
                  <option>Full-time</option>
                  <option>Part-time</option>
                  <option>Contract</option>
                  <option>Remote</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-on-surface-variant mb-2">Experience Level</label>
                <select className="w-full px-3 py-2 border border-line bg-surface text-on-surface rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none">
                  <option>All Levels</option>
                  <option>Entry Level</option>
                  <option>Mid Level</option>
                  <option>Senior Level</option>
                  <option>Executive</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-on-surface-variant mb-2">Salary Range</label>
                <select className="w-full px-3 py-2 border border-line bg-surface text-on-surface rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none">
                  <option>Any Salary</option>
                  <option>$50k - $75k</option>
                  <option>$75k - $100k</option>
                  <option>$100k - $150k</option>
                  <option>$150k+</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-on-surface-variant mb-2">Date Posted</label>
                <select className="w-full px-3 py-2 border border-line bg-surface text-on-surface rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none">
                  <option>Any Time</option>
                  <option>Last 24 hours</option>
                  <option>Last 3 days</option>
                  <option>Last week</option>
                  <option>Last month</option>
                </select>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Job Results */}
      <div className="space-y-4">
        {jobs.map((job) => (
          <div key={job.id} className="bg-surface-bright rounded-xl border border-line p-6 hover:shadow-lg hover:border-indigo-400/50 transition-all">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-start space-x-4">
                <img
                  src={job.logo}
                  alt={job.company}
                  className="w-16 h-16 rounded-lg object-cover"
                />
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <h3 className="text-xl font-semibold text-on-surface hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer">
                      {job.title}
                    </h3>
                    <div className="flex items-center bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 px-2 py-1 rounded-full text-xs font-medium">
                      <Star className="h-3 w-3 mr-1" />
                      {job.match} match
                    </div>
                  </div>
                  <p className="text-on-surface-variant font-medium mb-2">{job.company}</p>
                  <div className="flex items-center text-sm text-on-surface-variant space-x-4 mb-3">
                    <div className="flex items-center">
                      <MapPin className="h-4 w-4 mr-1" />
                      {job.location}
                    </div>
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 mr-1" />
                      {job.type}
                    </div>
                    <div className="flex items-center">
                      <DollarSign className="h-4 w-4 mr-1" />
                      {job.salary}
                    </div>
                    <div className="flex items-center">
                      <Users className="h-4 w-4 mr-1" />
                      {job.applicants}
                    </div>
                  </div>
                  <p className="text-on-surface-variant mb-4">{job.description}</p>
                  <div className="flex flex-wrap gap-2">
                    {job.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300 text-sm font-medium rounded-full"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              <button className="text-on-surface-variant hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                <Bookmark className="h-6 w-6" />
              </button>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-line">
              <span className="text-sm text-on-surface-variant">Posted {job.posted}</span>
              <div className="flex space-x-3">
                <button className="px-4 py-2 border border-line text-on-surface rounded-lg hover:bg-surface-variant transition-colors">
                  View Details
                </button>
                <button className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors">
                  Apply Now
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Load More */}
      <div className="text-center">
        <button className="px-8 py-3 border border-line text-on-surface rounded-lg hover:bg-surface-variant transition-colors">
          Load More Jobs
        </button>
      </div>
    </div>
  );
};

export default JobSearch;