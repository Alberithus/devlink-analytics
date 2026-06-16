'use client';

import React, { useEffect, useState } from 'react';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table';
import { Switch } from '@/components/ui/Switch';
import { Plus, Trash2, Edit2, Check, X, ExternalLink, BarChart3, Link as LinkIcon, User, Settings2, Upload, Palette } from 'lucide-react';

interface LinkItem {
  id: number;
  label: string;
  url: string;
  click_count: number;
  is_active: number;
}

export default function AdminPage() {
  const [links, setLinks] = useState<LinkItem[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Link Redirect Form state
  const [label, setLabel] = useState('');
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Profile Settings state
  const [profileUsername, setProfileUsername] = useState('developer');
  const [inputUsername, setInputUsername] = useState('');
  const [inputName, setInputName] = useState('');
  const [inputBio, setInputBio] = useState('');
  const [inputAvatarUrl, setInputAvatarUrl] = useState('');
  
  // Style states
  const [bgStyle, setBgStyle] = useState('solid-black');
  const [buttonStyle, setButtonStyle] = useState('bordered');
  const [fontStyle, setFontStyle] = useState('mono');

  const [settingsError, setSettingsError] = useState('');
  const [settingsSuccess, setSettingsSuccess] = useState('');
  const [settingsSubmitting, setSettingsSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Link edit state
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editLabel, setEditLabel] = useState('');
  const [editUrl, setEditUrl] = useState('');

  // Load links and settings
  const fetchLinks = async () => {
    try {
      const res = await fetch('/api/links');
      if (res.ok) {
        const data = await res.json();
        setLinks(data);
      }
    } catch (err) {
      console.error('Failed to load links:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchSettings = async () => {
    try {
      const res = await fetch('/api/settings');
      if (res.ok) {
        const data = await res.json();
        setProfileUsername(data.username);
        setInputUsername(data.username);
        setInputName(data.name);
        setInputBio(data.bio);
        setInputAvatarUrl(data.avatar_url);
        setBgStyle(data.bg_style || 'solid-black');
        setButtonStyle(data.button_style || 'bordered');
        setFontStyle(data.font_style || 'mono');
      }
    } catch (err) {
      console.error('Failed to load settings:', err);
    }
  };

  useEffect(() => { 
    fetchLinks();
    fetchSettings();
  }, []);

  // Add Link handler
  const handleAddLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    if (!label.trim() || !url.trim()) {
      setError('Please fill in all fields.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/links', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ label, url }),
      });

      if (res.ok) {
        setLabel('');
        setUrl('');
        setSuccess('Link added successfully!');
        fetchLinks();
      } else {
        const data = await res.json();
        setError(data.error || 'Failed to add link.');
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // Avatar local upload handler
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setSettingsError('');
    setSettingsSuccess('');

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (res.ok) {
        const data = await res.json();
        setInputAvatarUrl(data.url);
        setSettingsSuccess('Avatar uploaded successfully! Save to apply.');
      } else {
        const data = await res.json();
        setSettingsError(data.error || 'Upload failed.');
      }
    } catch (err) {
      setSettingsError('Error uploading file.');
    } finally {
      setUploading(false);
    }
  };

  // Save Settings handler
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsError('');
    setSettingsSuccess('');

    if (!inputUsername.trim() || !inputName.trim()) {
      setSettingsError('Username and Display Name are required.');
      return;
    }

    setSettingsSubmitting(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: inputUsername,
          name: inputName,
          bio: inputBio,
          avatar_url: inputAvatarUrl,
          bg_style: bgStyle,
          button_style: buttonStyle,
          font_style: fontStyle,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setProfileUsername(data.username);
        setSettingsSuccess('Profile settings updated successfully!');
      } else {
        const data = await res.json();
        setSettingsError(data.error || 'Failed to update settings.');
      }
    } catch (err) {
      setSettingsError('An error occurred. Please try again.');
    } finally {
      setSettingsSubmitting(false);
    }
  };

  // Toggle Visibility handler
  const handleToggleActive = async (id: number, currentActive: number) => {
    const newActive = currentActive === 1 ? 0 : 1;
    setLinks(prev =>
      prev.map(link => (link.id === id ? { ...link, is_active: newActive } : link))
    );

    try {
      const res = await fetch(`/api/links/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: newActive }),
      });

      if (!res.ok) {
        fetchLinks();
      }
    } catch (err) {
      console.error('Failed to toggle status:', err);
      fetchLinks();
    }
  };

  // Edit handlers
  const startEditing = (link: LinkItem) => {
    setEditingId(link.id);
    setEditLabel(link.label);
    setEditUrl(link.url);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditLabel('');
    setEditUrl('');
  };

  const handleSaveEdit = async (id: number) => {
    if (!editLabel.trim() || !editUrl.trim()) return;

    try {
      const res = await fetch(`/api/links/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ label: editLabel, url: editUrl }),
      });

      if (res.ok) {
        setEditingId(null);
        fetchLinks();
      }
    } catch (err) {
      console.error('Failed to save edits:', err);
    }
  };

  // Delete handler
  const handleDeleteLink = async (id: number) => {
    if (!confirm('Are you sure you want to delete this link?')) return;

    try {
      const res = await fetch(`/api/links/${id}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        fetchLinks();
      }
    } catch (err) {
      console.error('Failed to delete link:', err);
    }
  };

  const totalClicks = links.reduce((sum, link) => sum + link.click_count, 0);

  return (
    <main className="min-h-screen bg-black text-white py-12 px-6 selection:bg-white selection:text-black">
      <div className="max-w-6xl mx-auto space-y-10">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-zinc-800 pb-8 gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight font-mono">
              DEVLINK <span className="text-zinc-500 font-light">ANALYTICS</span>
            </h1>
            <p className="text-zinc-500 text-sm font-mono mt-1">
              Admin Control Panel • Configure profile settings, links, and track clicks
            </p>
          </div>
          <div className="flex items-center gap-3">
            <a
              href={`/${profileUsername}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 border border-zinc-800 bg-zinc-900/40 hover:bg-white hover:text-black hover:border-white transition-all duration-300 font-mono text-xs uppercase"
            >
              Public Profile (/@{profileUsername}) <ExternalLink size={12} />
            </a>
          </div>
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column - Forms (5/12 width) */}
          <div className="lg:col-span-5 space-y-8">
            
            {/* Profile Configuration Form */}
            <div className="border border-zinc-800 rounded p-6 bg-zinc-950/40 space-y-4 shadow-xl">
              <h2 className="text-md font-bold font-mono uppercase tracking-wide border-b border-zinc-850 pb-2 flex items-center gap-2">
                <User size={16} /> Profile Configuration
              </h2>
              <form onSubmit={handleSaveSettings} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-mono uppercase text-zinc-500">Profile Username (URL Path)</label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-zinc-650 font-mono text-sm">/</span>
                    <input
                      type="text"
                      value={inputUsername}
                      onChange={e => setInputUsername(e.target.value)}
                      placeholder="username"
                      className="w-full bg-black border border-zinc-800 rounded p-2 pl-6 text-sm font-mono text-white focus:outline-none focus:border-white focus:ring-1 focus:ring-white transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-mono uppercase text-zinc-500">Display Name</label>
                  <input
                    type="text"
                    value={inputName}
                    onChange={e => setInputName(e.target.value)}
                    placeholder="e.g. Jane Doe"
                    className="w-full bg-black border border-zinc-800 rounded p-2 text-sm font-mono text-white focus:outline-none focus:border-white focus:ring-1 focus:ring-white transition-all"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-mono uppercase text-zinc-500">Bio / Subtitle</label>
                  <textarea
                    value={inputBio}
                    onChange={e => setInputBio(e.target.value)}
                    placeholder="e.g. Fullstack Developer"
                    rows={2}
                    className="w-full bg-black border border-zinc-800 rounded p-2 text-sm font-mono text-white focus:outline-none focus:border-white focus:ring-1 focus:ring-white transition-all resize-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-mono uppercase text-zinc-500">Avatar Image URL</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={inputAvatarUrl}
                      onChange={e => setInputAvatarUrl(e.target.value)}
                      placeholder="e.g. https://github.com/name.png"
                      className="flex-1 bg-black border border-zinc-800 rounded p-2 text-sm font-mono text-white focus:outline-none focus:border-white focus:ring-1 focus:ring-white transition-all"
                    />
                    <label className={`cursor-pointer px-3 flex items-center justify-center border border-zinc-800 rounded bg-zinc-900/40 hover:bg-white hover:text-black hover:border-white transition-all font-mono text-xs uppercase select-none ${uploading ? 'opacity-50 cursor-wait' : ''}`}>
                      {uploading ? (
                        '...'
                      ) : (
                        <span className="flex items-center gap-1"><Upload size={12} /> PC</span>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        disabled={uploading}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                {/* Style Customization selectors */}
                <div className="border-t border-zinc-850 pt-4 space-y-4">
                  <h3 className="text-xs font-bold font-mono uppercase tracking-wider flex items-center gap-1.5 text-zinc-400">
                    <Palette size={12} /> Page Appearance Settings
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono uppercase text-zinc-500">Background</label>
                      <select
                        value={bgStyle}
                        onChange={e => setBgStyle(e.target.value)}
                        className="w-full bg-black border border-zinc-800 rounded p-1.5 text-xs font-mono text-white focus:outline-none focus:border-white focus:ring-1 focus:ring-white transition-all"
                      >
                        <option value="solid-black">Solid Black</option>
                        <option value="solid-zinc">Solid Zinc</option>
                        <option value="grid">Tech Grid</option>
                        <option value="dots">Dot Matrix</option>
                        <option value="gradient">Gradient</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-mono uppercase text-zinc-500">Button Style</label>
                      <select
                        value={buttonStyle}
                        onChange={e => setButtonStyle(e.target.value)}
                        className="w-full bg-black border border-zinc-800 rounded p-1.5 text-xs font-mono text-white focus:outline-none focus:border-white focus:ring-1 focus:ring-white transition-all"
                      >
                        <option value="bordered">Bordered</option>
                        <option value="filled">Filled</option>
                        <option value="glass">Glassmorphic</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-mono uppercase text-zinc-500">Typography</label>
                      <select
                        value={fontStyle}
                        onChange={e => setFontStyle(e.target.value)}
                        className="w-full bg-black border border-zinc-800 rounded p-1.5 text-xs font-mono text-white focus:outline-none focus:border-white focus:ring-1 focus:ring-white transition-all"
                      >
                        <option value="mono">Monospace</option>
                        <option value="sans">Sans-Serif</option>
                        <option value="serif">Serif</option>
                      </select>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={settingsSubmitting}
                  className="w-full h-10 flex items-center justify-center gap-2 border border-white bg-white hover:bg-black text-black hover:text-white rounded font-mono text-xs uppercase font-bold transition-all duration-300 disabled:opacity-50"
                >
                  <Settings2 size={14} /> Save Profile Settings
                </button>
              </form>

              {settingsError && <p className="text-red-550 text-xs font-mono">{settingsError}</p>}
              {settingsSuccess && <p className="text-zinc-400 text-xs font-mono">{settingsSuccess}</p>}
            </div>

            {/* Add Link Form */}
            <div className="border border-zinc-800 rounded p-6 bg-zinc-950/40 space-y-4 shadow-xl">
              <h2 className="text-md font-bold font-mono uppercase tracking-wide border-b border-zinc-850 pb-2 flex items-center gap-2">
                <LinkIcon size={16} /> Add New Redirect Link
              </h2>
              <form onSubmit={handleAddLink} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-mono uppercase text-zinc-500">Link Label</label>
                  <input
                    type="text"
                    value={label}
                    onChange={e => setLabel(e.target.value)}
                    placeholder="e.g. GitHub Profile"
                    className="w-full bg-black border border-zinc-800 rounded p-2 text-sm font-mono text-white focus:outline-none focus:border-white focus:ring-1 focus:ring-white transition-all"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-mono uppercase text-zinc-500">Redirect URL</label>
                  <input
                    type="text"
                    value={url}
                    onChange={e => setUrl(e.target.value)}
                    placeholder="e.g. https://github.com/username"
                    className="w-full bg-black border border-zinc-800 rounded p-2 text-sm font-mono text-white focus:outline-none focus:border-white focus:ring-1 focus:ring-white transition-all"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-10 flex items-center justify-center gap-2 border border-white bg-white hover:bg-black text-black hover:text-white rounded font-mono text-xs uppercase font-bold transition-all duration-300 disabled:opacity-50"
                >
                  <Plus size={14} /> Add Link
                </button>
              </form>

              {error && <p className="text-red-550 text-xs font-mono">{error}</p>}
              {success && <p className="text-zinc-400 text-xs font-mono">{success}</p>}
            </div>

          </div>

          {/* Right Column - Table & Stats (7/12 width) */}
          <div className="lg:col-span-7 space-y-8">
            
            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="border border-zinc-850 p-5 rounded bg-zinc-950/20 shadow-lg">
                <div className="flex items-center gap-3 text-zinc-500 text-xs font-mono uppercase">
                  <LinkIcon size={14} /> Active Links
                </div>
                <p className="text-3xl font-bold mt-2 font-mono">
                  {links.filter(l => l.is_active === 1).length} / {links.length}
                </p>
              </div>
              <div className="border border-zinc-850 p-5 rounded bg-zinc-950/20 shadow-lg">
                <div className="flex items-center gap-3 text-zinc-500 text-xs font-mono uppercase">
                  <BarChart3 size={14} /> Click Redirects
                </div>
                <p className="text-3xl font-bold mt-2 font-mono text-white">
                  {totalClicks}
                </p>
              </div>
            </div>

            {/* Links Table */}
            <div className="space-y-4">
              <h2 className="text-lg font-bold font-mono uppercase tracking-wide">
                Link Analytics & Status
              </h2>
              {loading ? (
                <div className="text-center p-12 border border-zinc-850 rounded font-mono text-zinc-500 text-sm">
                  Loading analytics...
                </div>
              ) : links.length === 0 ? (
                <div className="text-center p-12 border border-dashed border-zinc-800 rounded font-mono text-zinc-500 text-sm">
                  No links created yet. Add a redirect link in the form to get started.
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[70px] text-center">Status</TableHead>
                      <TableHead>Label</TableHead>
                      <TableHead>Destination URL</TableHead>
                      <TableHead className="w-[100px] text-right font-semibold">Clicks</TableHead>
                      <TableHead className="w-[100px] text-center">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {links.map(link => {
                      const isEditing = editingId === link.id;
                      return (
                        <TableRow key={link.id}>
                          {/* Active Toggle */}
                          <TableCell className="text-center">
                            <div className="flex items-center justify-center">
                              <Switch
                                checked={link.is_active === 1}
                                onChange={() => handleToggleActive(link.id, link.is_active)}
                              />
                            </div>
                          </TableCell>
                          
                          {/* Label */}
                          <TableCell className="font-semibold text-white">
                            {isEditing ? (
                              <input
                                type="text"
                                value={editLabel}
                                onChange={e => setEditLabel(e.target.value)}
                                className="bg-black border border-zinc-800 focus:border-white rounded p-1 text-sm font-mono text-white w-full focus:outline-none focus:ring-1 focus:ring-white"
                              />
                            ) : (
                              <span className={link.is_active === 0 ? 'text-zinc-500 line-through decoration-zinc-805' : ''}>
                                {link.label}
                              </span>
                            )}
                          </TableCell>
                          
                          {/* URL */}
                          <TableCell className="text-zinc-400 max-w-[200px] truncate">
                            {isEditing ? (
                              <input
                                type="text"
                                value={editUrl}
                                onChange={e => setEditUrl(e.target.value)}
                                className="bg-black border border-zinc-800 focus:border-white rounded p-1 text-sm font-mono text-white w-full focus:outline-none focus:ring-1 focus:ring-white"
                              />
                            ) : (
                              <a
                                href={link.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="hover:underline hover:text-white flex items-center gap-1"
                              >
                                {link.url} <ExternalLink size={10} className="text-zinc-550 inline" />
                              </a>
                            )}
                          </TableCell>
                          
                          {/* Clicks */}
                          <TableCell className="text-right font-bold text-white">
                            {link.click_count}
                          </TableCell>
                          
                          {/* Actions */}
                          <TableCell>
                            <div className="flex items-center justify-center gap-2">
                              {isEditing ? (
                                <>
                                  <button
                                    onClick={() => handleSaveEdit(link.id)}
                                    className="p-1 hover:bg-zinc-800 rounded text-white transition-colors"
                                    title="Save edits"
                                  >
                                    <Check size={12} />
                                  </button>
                                  <button
                                    onClick={cancelEditing}
                                    className="p-1 hover:bg-zinc-800 rounded text-zinc-500 hover:text-white transition-colors"
                                    title="Cancel"
                                  >
                                    <X size={12} />
                                  </button>
                                </>
                              ) : (
                                <>
                                  <button
                                    onClick={() => startEditing(link)}
                                    className="p-1 hover:bg-zinc-800 rounded text-zinc-400 hover:text-white transition-colors"
                                    title="Edit link"
                                  >
                                    <Edit2 size={12} />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteLink(link.id)}
                                    className="p-1 hover:bg-zinc-800 rounded text-zinc-450 hover:text-red-500 transition-colors"
                                    title="Delete link"
                                  >
                                    <Trash2 size={12} />
                                  </button>
                                </>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </div>
            
          </div>
          
        </div>
      </div>
    </main>
  );
}
