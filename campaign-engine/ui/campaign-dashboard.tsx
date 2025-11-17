/**
 * Campaign Dashboard - Admin UI Component
 * INDIA TEAM - Campaign management and monitoring
 */

import React, { useState, useEffect } from 'react';
import { Campaign, CampaignStatus, CampaignType, CampaignMetrics } from '../core/types';
import { CampaignEngine } from '../core/engine';

interface CampaignDashboardProps {
  engine: CampaignEngine;
}

export const CampaignDashboard: React.FC<CampaignDashboardProps> = ({ engine }) => {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);
  const [metrics, setMetrics] = useState<Record<string, CampaignMetrics>>({});
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'active' | 'scheduled' | 'completed' | 'draft'>('active');

  useEffect(() => {
    loadCampaigns();
    const interval = setInterval(loadCampaigns, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, [engine]);

  const loadCampaigns = async () => {
    try {
      const allCampaigns = engine.getAllCampaigns();
      setCampaigns(allCampaigns);
      
      // Load metrics for each campaign
      const metricsData: Record<string, CampaignMetrics> = {};
      for (const campaign of allCampaigns) {
        // In a real implementation, this would be async
        metricsData[campaign.id] = campaign.metrics;
      }
      setMetrics(metricsData);
      
      setLoading(false);
    } catch (error) {
      console.error('Error loading campaigns:', error);
      setLoading(false);
    }
  };

  const getStatusColor = (status: CampaignStatus): string => {
    switch (status) {
      case CampaignStatus.ACTIVE: return 'bg-green-100 text-green-800';
      case CampaignStatus.SCHEDULED: return 'bg-blue-100 text-blue-800';
      case CampaignStatus.COMPLETED: return 'bg-gray-100 text-gray-800';
      case CampaignStatus.PAUSED: return 'bg-yellow-100 text-yellow-800';
      case CampaignStatus.DRAFT: return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeIcon = (type: CampaignType): string => {
    switch (type) {
      case CampaignType.SEASONAL: return '🌱';
      case CampaignType.WEATHER_TRIGGERED: return '⛈️';
      case CampaignType.DATABASE_REACTIVATION: return '🔄';
      case CampaignType.REVIEW_REQUEST: return '⭐';
      case CampaignType.EMERGENCY_RESPONSE: return '🚨';
      case CampaignType.MAINTENANCE_REMINDER: return '🔧';
      default: return '📧';
    }
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatPercentage = (value: number): string => {
    return `${(value * 100).toFixed(2)}%`;
  };

  const filteredCampaigns = campaigns.filter(campaign => {
    switch (activeTab) {
      case 'active': return campaign.status === CampaignStatus.ACTIVE;
      case 'scheduled': return campaign.status === CampaignStatus.SCHEDULED;
      case 'completed': return campaign.status === CampaignStatus.COMPLETED;
      case 'draft': return campaign.status === CampaignStatus.DRAFT;
      default: return true;
    }
  });

  const totalMetrics = campaigns.reduce((acc, campaign) => {
    const campaignMetrics = metrics[campaign.id];
    if (campaignMetrics) {
      return {
        sent: acc.sent + campaignMetrics.sent,
        delivered: acc.delivered + campaignMetrics.delivered,
        opened: acc.opened + campaignMetrics.opened,
        clicked: acc.clicked + campaignMetrics.clicked,
        converted: acc.converted + campaignMetrics.converted,
        revenue: acc.revenue + campaignMetrics.revenue
      };
    }
    return acc;
  }, { sent: 0, delivered: 0, opened: 0, clicked: 0, converted: 0, revenue: 0 });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Campaign Dashboard
        </h1>
        <p className="text-gray-600">
          Monitor and manage your automated campaigns
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4 mb-8">
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm font-medium text-gray-500">Total Sent</div>
          <div className="text-2xl font-bold text-gray-900">{totalMetrics.sent.toLocaleString()}</div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm font-medium text-gray-500">Delivered</div>
          <div className="text-2xl font-bold text-green-600">{totalMetrics.delivered.toLocaleString()}</div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm font-medium text-gray-500">Opened</div>
          <div className="text-2xl font-bold text-blue-600">{totalMetrics.opened.toLocaleString()}</div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm font-medium text-gray-500">Clicked</div>
          <div className="text-2xl font-bold text-purple-600">{totalMetrics.clicked.toLocaleString()}</div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm font-medium text-gray-500">Converted</div>
          <div className="text-2xl font-bold text-orange-600">{totalMetrics.converted.toLocaleString()}</div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm font-medium text-gray-500">Revenue</div>
          <div className="text-2xl font-bold text-green-700">{formatCurrency(totalMetrics.revenue)}</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            {[
              { key: 'active', label: 'Active', count: campaigns.filter(c => c.status === CampaignStatus.ACTIVE).length },
              { key: 'scheduled', label: 'Scheduled', count: campaigns.filter(c => c.status === CampaignStatus.SCHEDULED).length },
              { key: 'completed', label: 'Completed', count: campaigns.filter(c => c.status === CampaignStatus.COMPLETED).length },
              { key: 'draft', label: 'Draft', count: campaigns.filter(c => c.status === CampaignStatus.DRAFT).length }
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as any)}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.key
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.label} ({tab.count})
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Campaign List */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <div className="grid gap-4">
            {filteredCampaigns.map((campaign) => {
              const campaignMetrics = metrics[campaign.id];
              const agencyShare = campaign.revenue?.actual?.agencyShare || 0;
              
              return (
                <div
                  key={campaign.id}
                  className="border rounded-lg p-4 hover:bg-gray-50 cursor-pointer"
                  onClick={() => setSelectedCampaign(campaign)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">{getTypeIcon(campaign.type)}</span>
                      <div>
                        <h3 className="text-lg font-medium text-gray-900">{campaign.name}</h3>
                        <p className="text-sm text-gray-500">{campaign.description}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(campaign.status)}`}>
                        {campaign.status}
                      </span>
                      <div className="text-right">
                        <div className="text-sm font-medium text-gray-900">
                          {formatCurrency(agencyShare)}
                        </div>
                        <div className="text-xs text-gray-500">Agency Share</div>
                      </div>
                    </div>
                  </div>
                  
                  {campaignMetrics && (
                    <div className="mt-4 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 text-sm">
                      <div>
                        <div className="text-gray-500">Sent</div>
                        <div className="font-medium">{campaignMetrics.sent.toLocaleString()}</div>
                      </div>
                      <div>
                        <div className="text-gray-500">Delivered</div>
                        <div className="font-medium">{campaignMetrics.delivered.toLocaleString()}</div>
                      </div>
                      <div>
                        <div className="text-gray-500">Opened</div>
                        <div className="font-medium">{campaignMetrics.opened.toLocaleString()}</div>
                      </div>
                      <div>
                        <div className="text-gray-500">Clicked</div>
                        <div className="font-medium">{campaignMetrics.clicked.toLocaleString()}</div>
                      </div>
                      <div>
                        <div className="text-gray-500">Converted</div>
                        <div className="font-medium">{campaignMetrics.converted.toLocaleString()}</div>
                      </div>
                      <div>
                        <div className="text-gray-500">ROI</div>
                        <div className="font-medium">{campaignMetrics.roi.toFixed(1)}%</div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
            
            {filteredCampaigns.length === 0 && (
              <div className="text-center py-12">
                <div className="text-gray-500 text-lg">No campaigns found</div>
                <p className="text-gray-400 mt-2">
                  {activeTab === 'active' && 'No active campaigns are currently running.'}
                  {activeTab === 'scheduled' && 'No campaigns are scheduled to run.'}
                  {activeTab === 'completed' && 'No campaigns have been completed yet.'}
                  {activeTab === 'draft' && 'No draft campaigns are available.'}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Campaign Detail Modal */}
      {selectedCampaign && (
        <CampaignDetailModal
          campaign={selectedCampaign}
          metrics={metrics[selectedCampaign.id]}
          onClose={() => setSelectedCampaign(null)}
        />
      )}
    </div>
  );
};

interface CampaignDetailModalProps {
  campaign: Campaign;
  metrics: CampaignMetrics;
  onClose: () => void;
}

const CampaignDetailModal: React.FC<CampaignDetailModalProps> = ({ campaign, metrics, onClose }) => {
  const agencyShare = campaign.revenue?.actual?.agencyShare || 0;
  const totalRevenue = campaign.revenue?.actual?.totalRevenue || 0;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg max-w-4xl w-full m-4 max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">{campaign.name}</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Campaign Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-3">Campaign Details</h3>
              <dl className="space-y-2">
                <div>
                  <dt className="text-sm font-medium text-gray-500">Type</dt>
                  <dd className="text-sm text-gray-900">{campaign.type}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Status</dt>
                  <dd className="text-sm text-gray-900">{campaign.status}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Created</dt>
                  <dd className="text-sm text-gray-900">{campaign.createdAt.toLocaleDateString()}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Updated</dt>
                  <dd className="text-sm text-gray-900">{campaign.updatedAt.toLocaleDateString()}</dd>
                </div>
              </dl>
            </div>

            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-3">Revenue Tracking</h3>
              <dl className="space-y-2">
                <div>
                  <dt className="text-sm font-medium text-gray-500">Total Revenue</dt>
                  <dd className="text-sm text-gray-900">${totalRevenue.toFixed(2)}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Agency Share (35%)</dt>
                  <dd className="text-sm text-gray-900">${agencyShare.toFixed(2)}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">ROI</dt>
                  <dd className="text-sm text-gray-900">{metrics?.roi.toFixed(1)}%</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Conversions</dt>
                  <dd className="text-sm text-gray-900">{metrics?.converted || 0}</dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Performance Metrics */}
          <div className="mb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-3">Performance Metrics</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{metrics?.sent || 0}</div>
                <div className="text-sm text-gray-500">Sent</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{metrics?.delivered || 0}</div>
                <div className="text-sm text-gray-500">Delivered</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">{metrics?.opened || 0}</div>
                <div className="text-sm text-gray-500">Opened</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">{metrics?.clicked || 0}</div>
                <div className="text-sm text-gray-500">Clicked</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">{metrics?.converted || 0}</div>
                <div className="text-sm text-gray-500">Converted</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-indigo-600">{(metrics?.engagementRate * 100).toFixed(1)}%</div>
                <div className="text-sm text-gray-500">Engagement</div>
              </div>
            </div>
          </div>

          {/* Channels */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-3">Channels</h3>
            <div className="space-y-2">
              {campaign.channels.map((channel, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                  <div>
                    <span className="font-medium">{channel.type.toUpperCase()}</span>
                    <span className="text-sm text-gray-500 ml-2">Sequence {channel.sequence}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 text-xs rounded ${
                      channel.enabled ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {channel.enabled ? 'Enabled' : 'Disabled'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};