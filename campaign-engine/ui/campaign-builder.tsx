/**
 * Campaign Builder - Admin UI Component
 * INDIA TEAM - Create and configure campaigns
 */

import React, { useState } from 'react';
import { 
  Campaign, 
  CampaignType, 
  ChannelType, 
  TriggerType,
  MessageTemplate,
  ChannelConfig,
  CampaignTrigger
} from '../core/types';
import { CAMPAIGN_TEMPLATES } from '../templates/campaign-templates';

interface CampaignBuilderProps {
  onSave: (campaign: Campaign) => void;
  onCancel: () => void;
  editCampaign?: Campaign;
}

export const CampaignBuilder: React.FC<CampaignBuilderProps> = ({ 
  onSave, 
  onCancel, 
  editCampaign 
}) => {
  const [step, setStep] = useState(1);
  const [campaign, setCampaign] = useState<Partial<Campaign>>({
    name: '',
    description: '',
    type: CampaignType.SEASONAL,
    channels: [],
    triggers: [],
    audience: {
      id: '',
      name: '',
      criteria: [],
      estimatedSize: 0,
      tags: []
    },
    revenue: {
      model: {
        type: 'percentage',
        baseValue: 0,
        sharePercentage: 35,
        industryMultiplier: 1,
        seasonalAdjustment: 1
      },
      attribution: {
        window: 30,
        method: 'linear',
        touchpoints: []
      },
      estimates: {
        totalRevenue: 0,
        agencyShare: 0,
        conversionRate: 0,
        averageOrderValue: 0,
        lifetimeValue: 0
      },
      actual: {
        totalRevenue: 0,
        agencyShare: 0,
        conversions: 0,
        orders: 0,
        updatedAt: new Date()
      }
    },
    ...editCampaign
  });

  const [selectedTemplate, setSelectedTemplate] = useState<string>('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleTemplateSelect = (templateKey: string) => {
    const template = CAMPAIGN_TEMPLATES[templateKey as keyof typeof CAMPAIGN_TEMPLATES];
    if (template) {
      setCampaign({
        ...campaign,
        name: template.name,
        description: template.description,
        type: template.type,
        channels: template.channels.map((ch: any) => ({
          ...ch,
          template: {
            ...ch.template,
            variables: ch.template.variables || []
          }
        })),
        triggers: template.triggers || [],
        revenue: template.revenue || campaign.revenue
      });
      setSelectedTemplate(templateKey);
    }
  };

  const validateStep = (stepNumber: number): boolean => {
    const newErrors: Record<string, string> = {};

    switch (stepNumber) {
      case 1:
        if (!campaign.name) newErrors.name = 'Campaign name is required';
        if (!campaign.description) newErrors.description = 'Description is required';
        if (!campaign.type) newErrors.type = 'Campaign type is required';
        break;
      case 2:
        if (!campaign.channels || campaign.channels.length === 0) {
          newErrors.channels = 'At least one channel is required';
        }
        break;
      case 3:
        if (!campaign.triggers || campaign.triggers.length === 0) {
          newErrors.triggers = 'At least one trigger is required';
        }
        break;
      case 4:
        if (!campaign.audience?.name) newErrors.audience = 'Audience segment is required';
        break;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep(step + 1);
    }
  };

  const handlePrevious = () => {
    setStep(step - 1);
  };

  const handleSave = () => {
    if (validateStep(step)) {
      const finalCampaign: Campaign = {
        ...campaign,
        id: editCampaign?.id || `campaign_${Date.now()}`,
        status: 'draft',
        createdAt: editCampaign?.createdAt || new Date(),
        updatedAt: new Date(),
        createdBy: 'admin',
        metrics: {
          sent: 0,
          delivered: 0,
          opened: 0,
          clicked: 0,
          converted: 0,
          revenue: 0,
          roi: 0,
          costPerAcquisition: 0,
          engagementRate: 0,
          unsubscribed: 0,
          complained: 0
        }
      } as Campaign;

      onSave(finalCampaign);
    }
  };

  const addChannel = () => {
    const newChannel: ChannelConfig = {
      type: ChannelType.EMAIL,
      enabled: true,
      template: {
        id: `template_${Date.now()}`,
        body: '',
        variables: []
      },
      sequence: (campaign.channels?.length || 0) + 1,
      delay: 0
    };

    setCampaign({
      ...campaign,
      channels: [...(campaign.channels || []), newChannel]
    });
  };

  const updateChannel = (index: number, updates: Partial<ChannelConfig>) => {
    const updatedChannels = [...(campaign.channels || [])];
    updatedChannels[index] = { ...updatedChannels[index], ...updates };
    setCampaign({ ...campaign, channels: updatedChannels });
  };

  const removeChannel = (index: number) => {
    const updatedChannels = [...(campaign.channels || [])];
    updatedChannels.splice(index, 1);
    setCampaign({ ...campaign, channels: updatedChannels });
  };

  const addTrigger = () => {
    const newTrigger: CampaignTrigger = {
      type: TriggerType.SCHEDULED,
      conditions: [],
      priority: 5
    };

    setCampaign({
      ...campaign,
      triggers: [...(campaign.triggers || []), newTrigger]
    });
  };

  const updateTrigger = (index: number, updates: Partial<CampaignTrigger>) => {
    const updatedTriggers = [...(campaign.triggers || [])];
    updatedTriggers[index] = { ...updatedTriggers[index], ...updates };
    setCampaign({ ...campaign, triggers: updatedTriggers });
  };

  const removeTrigger = (index: number) => {
    const updatedTriggers = [...(campaign.triggers || [])];
    updatedTriggers.splice(index, 1);
    setCampaign({ ...campaign, triggers: updatedTriggers });
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-medium text-gray-900">Campaign Basics</h3>
            
            {/* Template Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Start with a template (optional)
              </label>
              <select
                value={selectedTemplate}
                onChange={(e) => handleTemplateSelect(e.target.value)}
                className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select a template...</option>
                {Object.entries(CAMPAIGN_TEMPLATES).map(([key, template]) => (
                  <option key={key} value={key}>
                    {template.name} - {template.description}
                  </option>
                ))}
              </select>
            </div>

            {/* Campaign Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Campaign Name *
              </label>
              <input
                type="text"
                value={campaign.name || ''}
                onChange={(e) => setCampaign({ ...campaign, name: e.target.value })}
                className={`block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 ${
                  errors.name ? 'border-red-500' : ''
                }`}
                placeholder="Enter campaign name"
              />
              {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description *
              </label>
              <textarea
                value={campaign.description || ''}
                onChange={(e) => setCampaign({ ...campaign, description: e.target.value })}
                rows={3}
                className={`block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 ${
                  errors.description ? 'border-red-500' : ''
                }`}
                placeholder="Describe your campaign"
              />
              {errors.description && <p className="mt-1 text-sm text-red-600">{errors.description}</p>}
            </div>

            {/* Campaign Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Campaign Type *
              </label>
              <select
                value={campaign.type || ''}
                onChange={(e) => setCampaign({ ...campaign, type: e.target.value as CampaignType })}
                className={`block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 ${
                  errors.type ? 'border-red-500' : ''
                }`}
              >
                <option value="">Select campaign type</option>
                {Object.values(CampaignType).map((type) => (
                  <option key={type} value={type}>
                    {type.replace('_', ' ').toUpperCase()}
                  </option>
                ))}
              </select>
              {errors.type && <p className="mt-1 text-sm text-red-600">{errors.type}</p>}
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-medium text-gray-900">Channels & Messages</h3>
              <button
                onClick={addChannel}
                className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600"
              >
                Add Channel
              </button>
            </div>

            {errors.channels && <p className="text-sm text-red-600">{errors.channels}</p>}

            <div className="space-y-4">
              {campaign.channels?.map((channel, index) => (
                <div key={index} className="border rounded-lg p-4">
                  <div className="flex justify-between items-center mb-4">
                    <h4 className="font-medium">Channel {index + 1}</h4>
                    <button
                      onClick={() => removeChannel(index)}
                      className="text-red-500 hover:text-red-700"
                    >
                      Remove
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Channel Type
                      </label>
                      <select
                        value={channel.type}
                        onChange={(e) => updateChannel(index, { type: e.target.value as ChannelType })}
                        className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                      >
                        {Object.values(ChannelType).map((type) => (
                          <option key={type} value={type}>
                            {type.toUpperCase()}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Sequence
                      </label>
                      <input
                        type="number"
                        value={channel.sequence}
                        onChange={(e) => updateChannel(index, { sequence: parseInt(e.target.value) })}
                        className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        min="1"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Delay (minutes)
                      </label>
                      <input
                        type="number"
                        value={channel.delay || 0}
                        onChange={(e) => updateChannel(index, { delay: parseInt(e.target.value) })}
                        className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        min="0"
                      />
                    </div>

                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        checked={channel.enabled}
                        onChange={(e) => updateChannel(index, { enabled: e.target.checked })}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label className="ml-2 block text-sm text-gray-900">
                        Channel Enabled
                      </label>
                    </div>
                  </div>

                  {channel.type === ChannelType.EMAIL && (
                    <div className="mt-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Email Subject
                      </label>
                      <input
                        type="text"
                        value={channel.template.subject || ''}
                        onChange={(e) => updateChannel(index, {
                          template: { ...channel.template, subject: e.target.value }
                        })}
                        className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Enter email subject"
                      />
                    </div>
                  )}

                  <div className="mt-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Message Body
                    </label>
                    <textarea
                      value={channel.template.body}
                      onChange={(e) => updateChannel(index, {
                        template: { ...channel.template, body: e.target.value }
                      })}
                      rows={4}
                      className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter message body (use {{variable}} for personalization)"
                    />
                  </div>
                </div>
              ))}

              {(!campaign.channels || campaign.channels.length === 0) && (
                <div className="text-center py-8 text-gray-500">
                  No channels configured. Click "Add Channel" to get started.
                </div>
              )}
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-medium text-gray-900">Triggers</h3>
              <button
                onClick={addTrigger}
                className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600"
              >
                Add Trigger
              </button>
            </div>

            {errors.triggers && <p className="text-sm text-red-600">{errors.triggers}</p>}

            <div className="space-y-4">
              {campaign.triggers?.map((trigger, index) => (
                <div key={index} className="border rounded-lg p-4">
                  <div className="flex justify-between items-center mb-4">
                    <h4 className="font-medium">Trigger {index + 1}</h4>
                    <button
                      onClick={() => removeTrigger(index)}
                      className="text-red-500 hover:text-red-700"
                    >
                      Remove
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Trigger Type
                      </label>
                      <select
                        value={trigger.type}
                        onChange={(e) => updateTrigger(index, { type: e.target.value as TriggerType })}
                        className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                      >
                        {Object.values(TriggerType).map((type) => (
                          <option key={type} value={type}>
                            {type.replace('_', ' ').toUpperCase()}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Priority (1-10)
                      </label>
                      <input
                        type="number"
                        value={trigger.priority}
                        onChange={(e) => updateTrigger(index, { priority: parseInt(e.target.value) })}
                        className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        min="1"
                        max="10"
                      />
                    </div>
                  </div>

                  {trigger.type === TriggerType.WEATHER && (
                    <div className="mt-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Weather Condition
                      </label>
                      <select
                        className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="temperature">Temperature</option>
                        <option value="condition">Weather Condition</option>
                        <option value="alert">Weather Alert</option>
                      </select>
                    </div>
                  )}
                </div>
              ))}

              {(!campaign.triggers || campaign.triggers.length === 0) && (
                <div className="text-center py-8 text-gray-500">
                  No triggers configured. Click "Add Trigger" to get started.
                </div>
              )}
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-medium text-gray-900">Audience & Revenue</h3>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Audience Segment *
              </label>
              <input
                type="text"
                value={campaign.audience?.name || ''}
                onChange={(e) => setCampaign({
                  ...campaign,
                  audience: {
                    ...campaign.audience!,
                    name: e.target.value
                  }
                })}
                className={`block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 ${
                  errors.audience ? 'border-red-500' : ''
                }`}
                placeholder="Enter audience segment name"
              />
              {errors.audience && <p className="mt-1 text-sm text-red-600">{errors.audience}</p>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Average Order Value
                </label>
                <input
                  type="number"
                  value={campaign.revenue?.estimates?.averageOrderValue || 0}
                  onChange={(e) => setCampaign({
                    ...campaign,
                    revenue: {
                      ...campaign.revenue!,
                      estimates: {
                        ...campaign.revenue!.estimates,
                        averageOrderValue: parseFloat(e.target.value)
                      }
                    }
                  })}
                  className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                  min="0"
                  step="0.01"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Expected Conversion Rate (%)
                </label>
                <input
                  type="number"
                  value={(campaign.revenue?.estimates?.conversionRate || 0) * 100}
                  onChange={(e) => setCampaign({
                    ...campaign,
                    revenue: {
                      ...campaign.revenue!,
                      estimates: {
                        ...campaign.revenue!.estimates,
                        conversionRate: parseFloat(e.target.value) / 100
                      }
                    }
                  })}
                  className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                  min="0"
                  max="100"
                  step="0.1"
                />
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="font-medium text-gray-900 mb-2">Revenue Projection</h4>
              <div className="text-sm text-gray-600">
                <p>Agency Share (35%): ${((campaign.revenue?.estimates?.averageOrderValue || 0) * 0.35).toFixed(2)} per conversion</p>
                <p>Attribution Window: {campaign.revenue?.attribution?.window || 30} days</p>
                <p>Attribution Method: {campaign.revenue?.attribution?.method || 'linear'}</p>
              </div>
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-medium text-gray-900">Review & Launch</h3>

            <div className="bg-white border rounded-lg p-6">
              <h4 className="font-medium text-gray-900 mb-4">Campaign Summary</h4>
              
              <dl className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <dt className="text-sm font-medium text-gray-500">Name</dt>
                  <dd className="text-sm text-gray-900">{campaign.name}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Type</dt>
                  <dd className="text-sm text-gray-900">{campaign.type}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Channels</dt>
                  <dd className="text-sm text-gray-900">{campaign.channels?.length || 0}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Triggers</dt>
                  <dd className="text-sm text-gray-900">{campaign.triggers?.length || 0}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Audience</dt>
                  <dd className="text-sm text-gray-900">{campaign.audience?.name}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Expected Revenue per Conversion</dt>
                  <dd className="text-sm text-gray-900">${(campaign.revenue?.estimates?.averageOrderValue || 0).toFixed(2)}</dd>
                </div>
              </dl>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-medium text-blue-900 mb-2">Ready to Launch!</h4>
              <p className="text-sm text-blue-700">
                Your campaign is configured and ready to be saved. It will be created in draft status and can be activated later.
              </p>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          {editCampaign ? 'Edit Campaign' : 'Create Campaign'}
        </h2>
        <p className="text-gray-600">
          Configure your automated campaign with channels, triggers, and audience targeting.
        </p>
      </div>

      {/* Progress Steps */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          {[1, 2, 3, 4, 5].map((stepNumber) => (
            <div
              key={stepNumber}
              className={`flex items-center ${
                stepNumber <= step ? 'text-blue-600' : 'text-gray-400'
              }`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${
                  stepNumber <= step
                    ? 'bg-blue-600 border-blue-600 text-white'
                    : 'border-gray-300 text-gray-400'
                }`}
              >
                {stepNumber}
              </div>
              <span className="ml-2 text-sm font-medium hidden sm:block">
                {stepNumber === 1 && 'Basics'}
                {stepNumber === 2 && 'Channels'}
                {stepNumber === 3 && 'Triggers'}
                {stepNumber === 4 && 'Audience'}
                {stepNumber === 5 && 'Review'}
              </span>
              {stepNumber < 5 && (
                <div className="hidden sm:block w-16 h-0.5 bg-gray-300 ml-4" />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Step Content */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        {renderStep()}
      </div>

      {/* Navigation */}
      <div className="flex justify-between">
        <div>
          {step > 1 && (
            <button
              onClick={handlePrevious}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
            >
              Previous
            </button>
          )}
        </div>
        <div className="flex space-x-3">
          <button
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
          >
            Cancel
          </button>
          {step < 5 ? (
            <button
              onClick={handleNext}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700"
            >
              Next
            </button>
          ) : (
            <button
              onClick={handleSave}
              className="px-4 py-2 text-sm font-medium text-white bg-green-600 border border-transparent rounded-md hover:bg-green-700"
            >
              Save Campaign
            </button>
          )}
        </div>
      </div>
    </div>
  );
};