'use client';

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { aiAPI } from '@/lib/api';
import { Brain, TrendingUp, AlertCircle, Lightbulb, Send, Sparkles } from 'lucide-react';

export default function AIPage() {
  const [insights, setInsights] = useState<any[]>([]);
  const [query, setQuery] = useState('');
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [asking, setAsking] = useState(false);

  useEffect(() => {
    loadInsights();
  }, []);

  const loadInsights = async () => {
    try {
      const response = await aiAPI.getInsights();
      setInsights(response.data.insights || []);
    } catch (error) {
      console.error('Failed to load insights:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateInsights = async () => {
    setGenerating(true);
    try {
      await aiAPI.generateInsights();
      await loadInsights();
      alert('New insights generated successfully!');
    } catch (error) {
      console.error('Failed to generate insights:', error);
      alert('Failed to generate insights');
    } finally {
      setGenerating(false);
    }
  };

  const handleAskAI = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setAsking(true);
    setAnswer('');
    try {
      const response = await aiAPI.askAI(query);
      setAnswer(response.data.answer);
    } catch (error) {
      console.error('Failed to ask AI:', error);
      setAnswer('Sorry, I could not process your question. Please try again.');
    } finally {
      setAsking(false);
    }
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'forecast': return <TrendingUp className="text-blue-600" size={24} />;
      case 'alert': return <AlertCircle className="text-red-600" size={24} />;
      case 'recommendation': return <Lightbulb className="text-yellow-600" size={24} />;
      case 'trend': return <Sparkles className="text-purple-600" size={24} />;
      default: return <Brain className="text-gray-600" size={24} />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'border-red-500 bg-red-50';
      case 'medium': return 'border-yellow-500 bg-yellow-50';
      case 'low': return 'border-green-500 bg-green-50';
      default: return 'border-gray-500 bg-gray-50';
    }
  };

  return (
    <DashboardLayout>
      <div className="p-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Brain size={32} />
            AI Business Assistant
          </h1>
          <button
            onClick={handleGenerateInsights}
            disabled={generating}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 flex items-center gap-2"
          >
            <Sparkles size={20} />
            {generating ? 'Generating...' : 'Generate Insights'}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2">
            <div className="bg-white p-6 rounded-lg shadow mb-6">
              <h2 className="text-xl font-bold mb-4">Ask AI Assistant</h2>
              <form onSubmit={handleAskAI} className="space-y-4">
                <div>
                  <textarea
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    rows={3}
                    placeholder="Ask me anything about your business... e.g., 'Which product was most profitable last week?' or 'Show me my top customers'"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </div>
                <button
                  type="submit"
                  disabled={asking || !query.trim()}
                  className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 flex items-center gap-2"
                >
                  <Send size={20} />
                  {asking ? 'Thinking...' : 'Ask AI'}
                </button>
              </form>

              {answer && (
                <div className="mt-6 p-4 bg-blue-50 border-l-4 border-blue-500 rounded">
                  <p className="font-medium text-blue-900 mb-2">AI Response:</p>
                  <p className="text-gray-700">{answer}</p>
                </div>
              )}
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-xl font-bold mb-4">AI Insights & Recommendations</h2>
              {insights.length > 0 ? (
                <div className="space-y-4">
                  {insights.map(insight => (
                    <div
                      key={insight.id}
                      className={`p-4 border-l-4 rounded-lg ${getPriorityColor(insight.priority)}`}
                    >
                      <div className="flex items-start gap-3">
                        {getInsightIcon(insight.type)}
                        <div className="flex-1">
                          <h3 className="font-bold text-lg mb-1">{insight.title}</h3>
                          <p className="text-gray-700 mb-2">{insight.description}</p>
                          <div className="flex items-center gap-2 text-sm text-gray-500">
                            <span className="px-2 py-1 bg-white rounded-full">{insight.type}</span>
                            <span className="px-2 py-1 bg-white rounded-full">{insight.priority} priority</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Brain className="mx-auto text-gray-400 mb-4" size={48} />
                  <p className="text-gray-500 mb-4">No insights available yet</p>
                  <button
                    onClick={handleGenerateInsights}
                    className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
                  >
                    Generate First Insights
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-gradient-to-br from-blue-500 to-purple-600 text-white p-6 rounded-lg shadow">
              <h3 className="text-xl font-bold mb-4">Business Health Score</h3>
              <div className="text-center">
                <div className="text-6xl font-bold mb-2">85</div>
                <p className="text-blue-100">Out of 100</p>
              </div>
              <div className="mt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Sales Performance</span>
                  <span className="font-bold">90%</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Customer Growth</span>
                  <span className="font-bold">85%</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Inventory Health</span>
                  <span className="font-bold">80%</span>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-bold mb-4">Quick Insights</h3>
              <div className="space-y-3">
                <div className="p-3 bg-green-50 rounded-lg">
                  <p className="text-sm font-medium text-green-800">Peak Hour Detected</p>
                  <p className="text-xs text-green-600">12:00 - 13:00 has highest orders</p>
                </div>
                <div className="p-3 bg-yellow-50 rounded-lg">
                  <p className="text-sm font-medium text-yellow-800">Restock Alert</p>
                  <p className="text-xs text-yellow-600">5 products need restocking</p>
                </div>
                <div className="p-3 bg-blue-50 rounded-lg">
                  <p className="text-sm font-medium text-blue-800">Trending Product</p>
                  <p className="text-xs text-blue-600">Sales up 25% this week</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-bold mb-4">AI Capabilities</h3>
              <ul className="space-y-2 text-sm text-gray-600">
                <li className="flex items-start gap-2">
                  <span className="text-green-600">✓</span>
                  <span>Demand forecasting</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600">✓</span>
                  <span>Trend prediction</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600">✓</span>
                  <span>Restock suggestions</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600">✓</span>
                  <span>Slow-stock detection</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600">✓</span>
                  <span>Peak-hour analysis</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600">✓</span>
                  <span>Profit optimization</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
