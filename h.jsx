import React, { useState, useEffect } from 'react';
import { Calendar, Users, CheckCircle, XCircle, Clock, BarChart3, UserPlus, Download, Filter, Target, Trophy, Star, Zap, MessageSquare, Edit3 } from 'lucide-react';

const SoccerTeamTracker = () => {
  const [players, setPlayers] = useState([
    { id: 1, name: 'Marcus Silva', email: 'marcus@team.com', ageGroup: 'U13', position: 'Forward', jersey: 10 },
    { id: 2, name: 'Tyler Rodriguez', email: 'tyler@team.com', ageGroup: 'U16', position: 'Midfielder', jersey: 8 },
    { id: 3, name: 'James Wilson', email: 'james@team.com', ageGroup: 'U9', position: 'Winger', jersey: 7 },
    { id: 4, name: 'David Thompson', email: 'david@team.com', ageGroup: 'U13', position: 'Defender', jersey: 4 },
    { id: 5, name: 'Michael Brown', email: 'michael@team.com', ageGroup: 'U16', position: 'Goalkeeper', jersey: 1 }
  ]);
  
  const [attendance, setAttendance] = useState({});
  const [skillAssessments, setSkillAssessments] = useState({});
  const [playerNotes, setPlayerNotes] = useState({});
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [activeTab, setActiveTab] = useState('attendance');
  const [selectedAgeGroup, setSelectedAgeGroup] = useState('All');
  const [animatingStudents, setAnimatingStudents] = useState(new Set());
  const [animatingSkills, setAnimatingSkills] = useState(new Set());
  const [editingNote, setEditingNote] = useState(null);
  const [tempNote, setTempNote] = useState('');
  
  // Form states
  const [newPlayerName, setNewPlayerName] = useState('');
  const [newPlayerEmail, setNewPlayerEmail] = useState('');
  const [newPlayerAgeGroup, setNewPlayerAgeGroup] = useState('U9');
  const [newPlayerPosition, setNewPlayerPosition] = useState('');
  const [newPlayerJersey, setNewPlayerJersey] = useState('');

  const ageGroups = ['U9', 'U13', 'U16'];
  const ageGroupColors = {
    'U9': 'bg-purple-500',
    'U13': 'bg-blue-500', 
    'U16': 'bg-indigo-500'
  };

  const skills = [
    { id: 'coachability', name: 'Coachability/Attitude', icon: '🎯' },
    { id: 'gameiq', name: 'Game IQ', icon: '🧠' },
    { id: 'leadership', name: 'Leadership/Teamwork', icon: '👥' },
    { id: 'shooting', name: 'Shooting', icon: '⚽' },
    { id: 'passing', name: 'Passing', icon: '🎯' },
    { id: 'dribbling', name: 'Dribbling', icon: '⚡' }
  ];

  // Initialize today's attendance
  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    if (!attendance[today]) {
      const todayAttendance = {};
      players.forEach(player => {
        todayAttendance[player.id] = null;
      });
      setAttendance(prev => ({
        ...prev,
        [today]: todayAttendance
      }));
    }
  }, [players]);

  const markAttendance = (playerId, status) => {
    setAnimatingStudents(prev => new Set([...prev, playerId]));
    
    setAttendance(prev => ({
      ...prev,
      [selectedDate]: {
        ...prev[selectedDate],
        [playerId]: status
      }
    }));
    
    setTimeout(() => {
      setAnimatingStudents(prev => {
        const newSet = new Set(prev);
        newSet.delete(playerId);
        return newSet;
      });
    }, 500);
  };

  const assessSkill = (playerId, skillId, rating) => {
    const skillKey = `${playerId}-${skillId}`;
    setAnimatingSkills(prev => new Set([...prev, skillKey]));
    
    setSkillAssessments(prev => ({
      ...prev,
      [selectedDate]: {
        ...prev[selectedDate],
        [playerId]: {
          ...prev[selectedDate]?.[playerId],
          [skillId]: rating
        }
      }
    }));
    
    setTimeout(() => {
      setAnimatingSkills(prev => {
        const newSet = new Set(prev);
        newSet.delete(skillKey);
        return newSet;
      });
    }, 500);
  };

  const updatePlayerNote = (playerId, skillId, note) => {
    setPlayerNotes(prev => ({
      ...prev,
      [playerId]: {
        ...prev[playerId],
        [skillId]: note
      }
    }));
  };

  const startEditingNote = (playerId, skillId) => {
    setEditingNote(`${playerId}-${skillId}`);
    setTempNote(playerNotes[playerId]?.[skillId] || '');
  };

  const saveNote = (playerId, skillId) => {
    updatePlayerNote(playerId, skillId, tempNote);
    setEditingNote(null);
    setTempNote('');
  };

  const cancelEditNote = () => {
    setEditingNote(null);
    setTempNote('');
  };

  const addPlayer = () => {
    if (newPlayerName.trim()) {
      const newPlayer = {
        id: Math.max(...players.map(p => p.id)) + 1,
        name: newPlayerName.trim(),
        email: newPlayerEmail.trim() || `${newPlayerName.toLowerCase().replace(/\s+/g, '.')}@team.com`,
        ageGroup: newPlayerAgeGroup,
        position: newPlayerPosition.trim() || 'Player',
        jersey: parseInt(newPlayerJersey) || Math.floor(Math.random() * 99) + 1
      };
      setPlayers([...players, newPlayer]);
      
      // Clear form
      setNewPlayerName('');
      setNewPlayerEmail('');
      setNewPlayerAgeGroup('U9');
      setNewPlayerPosition('');
      setNewPlayerJersey('');
    }
  };

  const removePlayer = (playerId) => {
    setPlayers(players.filter(p => p.id !== playerId));
  };

  const getFilteredPlayers = () => {
    if (selectedAgeGroup === 'All') return players;
    return players.filter(player => player.ageGroup === selectedAgeGroup);
  };

  const getAttendanceStats = () => {
    const stats = {};
    players.forEach(player => {
      let present = 0;
      let absent = 0;
      let total = 0;

      Object.values(attendance).forEach(dayAttendance => {
        if (dayAttendance[player.id] !== undefined && dayAttendance[player.id] !== null) {
          total++;
          if (dayAttendance[player.id] === 'present') {
            present++;
          } else if (dayAttendance[player.id] === 'absent') {
            absent++;
          }
        }
      });

      stats[player.id] = {
        present,
        absent,
        total,
        percentage: total > 0 ? ((present / total) * 100).toFixed(1) : 0
      };
    });
    return stats;
  };

  const getSkillStats = () => {
    const stats = {};
    players.forEach(player => {
      const playerStats = {};
      skills.forEach(skill => {
        let total = 0;
        let count = 0;
        
        Object.keys(skillAssessments).forEach(date => {
          if (skillAssessments[date][player.id] && skillAssessments[date][player.id][skill.id]) {
            total += skillAssessments[date][player.id][skill.id];
            count++;
          }
        });
        
        playerStats[skill.id] = {
          average: count > 0 ? (total / count).toFixed(1) : 0,
          count: count
        };
      });
      stats[player.id] = playerStats;
    });
    return stats;
  };

  const exportData = () => {
    const attendanceStats = getAttendanceStats();
    const skillStats = getSkillStats();
    
    let csvContent = "Name,Email,Age Group,Position,Jersey,Attendance %,Present Days,Absent Days,Total Days";
    skills.forEach(skill => {
      csvContent += `,${skill.name} Avg,${skill.name} Count,${skill.name} Notes`;
    });
    csvContent += "\n";
    
    players.forEach(player => {
      const attendanceStat = attendanceStats[player.id];
      const playerSkillStats = skillStats[player.id];
      const playerNotesData = playerNotes[player.id] || {};
      
      let row = `${player.name},${player.email},${player.ageGroup},${player.position},#${player.jersey},${attendanceStat.percentage}%,${attendanceStat.present},${attendanceStat.absent},${attendanceStat.total}`;
      
      skills.forEach(skill => {
        const skillStat = playerSkillStats[skill.id];
        const note = playerNotesData[skill.id] || '';
        row += `,${skillStat.average},${skillStat.count},"${note.replace(/"/g, '""')}"`;
      });
      
      csvContent += row + "\n";
    });
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'soccer_team_complete_report.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const getTodayStats = () => {
    const today = new Date().toISOString().split('T')[0];
    const todayAttendance = attendance[today] || {};
    const todaySkills = skillAssessments[today] || {};
    
    let present = 0;
    let absent = 0;
    let notMarked = 0;
    let skillsAssessed = 0;

    const filteredPlayers = getFilteredPlayers();
    filteredPlayers.forEach(player => {
      const attendanceStatus = todayAttendance[player.id];
      if (attendanceStatus === 'present') present++;
      else if (attendanceStatus === 'absent') absent++;
      else notMarked++;

      const playerSkills = todaySkills[player.id] || {};
      skillsAssessed += Object.keys(playerSkills).length;
    });

    return { 
      present, 
      absent, 
      notMarked, 
      total: filteredPlayers.length,
      skillsAssessed,
      totalPossibleSkills: filteredPlayers.length * skills.length
    };
  };

  const getAgeGroupStats = () => {
    const ageGroupStats = {};
    ageGroups.forEach(group => {
      const groupPlayers = players.filter(p => p.ageGroup === group);
      ageGroupStats[group] = groupPlayers.length;
    });
    return ageGroupStats;
  };

  const attendanceStats = getAttendanceStats();
  const skillStats = getSkillStats();
  const todayStats = getTodayStats();
  const ageGroupStats = getAgeGroupStats();

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-green-600 to-blue-600 text-white rounded-lg shadow-lg p-6 mb-6">
          <h1 className="text-3xl font-bold mb-2">⚽ Soccer Team Management System</h1>
          <p className="text-green-100">Complete attendance, skills tracking, and development notes for your soccer team</p>
        </div>

        {/* Age Group Filter */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Filter className="h-5 w-5 text-gray-500" />
              <span className="text-sm font-medium text-gray-700">Filter by Age Group:</span>
              <div className="flex space-x-2">
                <button
                  onClick={() => setSelectedAgeGroup('All')}
                  className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                    selectedAgeGroup === 'All' 
                      ? 'bg-gray-800 text-white' 
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  All ({players.length})
                </button>
                {ageGroups.map(group => (
                  <button
                    key={group}
                    onClick={() => setSelectedAgeGroup(group)}
                    className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                      selectedAgeGroup === group 
                        ? `${ageGroupColors[group]} text-white` 
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    {group} ({ageGroupStats[group]})
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
          <div className="bg-blue-500 text-white p-4 rounded-lg">
            <div className="flex items-center">
              <Users className="h-8 w-8 mr-3" />
              <div>
                <p className="text-blue-100">
                  {selectedAgeGroup === 'All' ? 'Total Players' : `${selectedAgeGroup} Players`}
                </p>
                <p className="text-2xl font-bold">{getFilteredPlayers().length}</p>
              </div>
            </div>
          </div>
          <div className="bg-green-500 text-white p-4 rounded-lg">
            <div className="flex items-center">
              <CheckCircle className="h-8 w-8 mr-3" />
              <div>
                <p className="text-green-100">Present Today</p>
                <p className="text-2xl font-bold">{todayStats.present}</p>
              </div>
            </div>
          </div>
          <div className="bg-red-500 text-white p-4 rounded-lg">
            <div className="flex items-center">
              <XCircle className="h-8 w-8 mr-3" />
              <div>
                <p className="text-red-100">Absent Today</p>
                <p className="text-2xl font-bold">{todayStats.absent}</p>
              </div>
            </div>
          </div>
          <div className="bg-purple-500 text-white p-4 rounded-lg">
            <div className="flex items-center">
              <Target className="h-8 w-8 mr-3" />
              <div>
                <p className="text-purple-100">Skills Assessed</p>
                <p className="text-2xl font-bold">{todayStats.skillsAssessed}</p>
              </div>
            </div>
          </div>
          <div className="bg-orange-500 text-white p-4 rounded-lg">
            <div className="flex items-center">
              <Trophy className="h-8 w-8 mr-3" />
              <div>
                <p className="text-orange-100">Completion</p>
                <p className="text-2xl font-bold">
                  {todayStats.totalPossibleSkills > 0 
                    ? Math.round((todayStats.skillsAssessed / todayStats.totalPossibleSkills) * 100) 
                    : 0}%
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white rounded-lg shadow-sm mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {[
                { id: 'attendance', label: 'Attendance', icon: Calendar },
                { id: 'skills', label: 'Skills Assessment', icon: Target },
                { id: 'notes', label: 'Development Notes', icon: MessageSquare },
                { id: 'players', label: 'Manage Players', icon: Users },
                { id: 'reports', label: 'Reports', icon: BarChart3 }
              ].map(tab => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center py-4 px-2 border-b-2 font-medium text-sm ${
                      activeTab === tab.id
                        ? 'border-green-500 text-green-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <Icon className="h-5 w-5 mr-2" />
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {/* Attendance Tab */}
            {activeTab === 'attendance' && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-gray-800">Mark Attendance</h2>
                  <div className="flex items-center space-x-4">
                    <label className="text-sm font-medium text-gray-700">Date:</label>
                    <input
                      type="date"
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      className="border border-gray-300 rounded-md px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  {getFilteredPlayers()
                    .filter(player => {
                      const dayAttendance = attendance[selectedDate] || {};
                      const status = dayAttendance[player.id];
                      return !status || animatingStudents.has(player.id);
                    })
                    .map(player => {
                      const dayAttendance = attendance[selectedDate] || {};
                      const status = dayAttendance[player.id];
                      const isAnimating = animatingStudents.has(player.id);
                      
                      return (
                        <div 
                          key={player.id} 
                          className={`flex items-center justify-between p-4 bg-gray-50 rounded-lg transition-all duration-500 ease-in-out transform ${
                            isAnimating 
                              ? 'opacity-0 scale-95 translate-x-4' 
                              : 'opacity-100 scale-100 translate-x-0'
                          }`}
                        >
                          <div>
                            <div className="flex items-center space-x-3">
                              <span className={`px-2 py-1 text-xs font-medium text-white rounded-full ${ageGroupColors[player.ageGroup]}`}>
                                {player.ageGroup}
                              </span>
                              <div>
                                <p className="font-medium text-gray-800">{player.name}</p>
                                <p className="text-sm text-gray-600">#{player.jersey} • {player.position}</p>
                              </div>
                            </div>
                          </div>
                          <div className="flex space-x-2">
                            <button
                              onClick={() => markAttendance(player.id, 'present')}
                              disabled={isAnimating}
                              className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 transform ${
                                isAnimating && status === 'present'
                                  ? 'bg-green-500 text-white scale-105 shadow-lg' 
                                  : 'bg-white text-green-600 border border-green-600 hover:bg-green-50 hover:scale-105'
                              } disabled:cursor-not-allowed`}
                            >
                              Present
                            </button>
                            <button
                              onClick={() => markAttendance(player.id, 'absent')}
                              disabled={isAnimating}
                              className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 transform ${
                                isAnimating && status === 'absent'
                                  ? 'bg-red-500 text-white scale-105 shadow-lg' 
                                  : 'bg-white text-red-600 border border-red-600 hover:bg-red-50 hover:scale-105'
                              } disabled:cursor-not-allowed`}
                            >
                              Absent
                            </button>
                            <button
                              onClick={() => markAttendance(player.id, 'late')}
                              disabled={isAnimating}
                              className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 transform ${
                                isAnimating && status === 'late'
                                  ? 'bg-yellow-500 text-white scale-105 shadow-lg' 
                                  : 'bg-white text-yellow-600 border border-yellow-600 hover:bg-yellow-50 hover:scale-105'
                              } disabled:cursor-not-allowed`}
                            >
                              Late
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  
                  {getFilteredPlayers().filter(player => {
                    const dayAttendance = attendance[selectedDate] || {};
                    const status = dayAttendance[player.id];
                    return !status && !animatingStudents.has(player.id);
                  }).length === 0 && getFilteredPlayers().length > 0 && animatingStudents.size === 0 && (
                    <div className="text-center py-8">
                      <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-3 animate-bounce" />
                      <p className="text-gray-600 font-medium">
                        All {selectedAgeGroup === 'All' ? '' : selectedAgeGroup + ' '}players attendance marked for {selectedDate}
                      </p>
                    </div>
                  )}
                  
                  {getFilteredPlayers().length === 0 && (
                    <div className="text-center py-8">
                      <Users className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                      <p className="text-gray-600 font-medium">No players found</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Skills Assessment Tab */}
            {activeTab === 'skills' && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-gray-800">Skills Assessment</h2>
                  <div className="flex items-center space-x-4">
                    <label className="text-sm font-medium text-gray-700">Date:</label>
                    <input
                      type="date"
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      className="border border-gray-300 rounded-md px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-6">
                  {getFilteredPlayers().map(player => {
                    const dayAssessments = skillAssessments[selectedDate] || {};
                    const playerAssessments = dayAssessments[player.id] || {};
                    const unassessedSkills = skills.filter(skill => !playerAssessments[skill.id]);
                    
                    if (unassessedSkills.length === 0) return null;

                    return (
                      <div key={player.id} className="bg-gray-50 rounded-lg p-4">
                        <div className="flex items-center space-x-3 mb-4">
                          <span className={`px-2 py-1 text-xs font-medium text-white rounded-full ${ageGroupColors[player.ageGroup]}`}>
                            {player.ageGroup}
                          </span>
                          <div>
                            <p className="font-medium text-gray-800">{player.name}</p>
                            <p className="text-sm text-gray-600">#{player.jersey} • {player.position}</p>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {unassessedSkills.map(skill => {
                            const skillKey = `${player.id}-${skill.id}`;
                            const isAnimating = animatingSkills.has(skillKey);
                            
                            return (
                              <div 
                                key={skill.id}
                                className={`bg-white rounded-lg p-4 text-center border-2 border-gray-200 transition-all duration-500 ease-in-out transform ${
                                  isAnimating 
                                    ? 'opacity-0 scale-90 translate-y-4' 
                                    : 'opacity-100 scale-100 translate-y-0'
                                }`}
                              >
                                <div className="text-2xl mb-2">{skill.icon}</div>
                                <p className="font-medium text-gray-800 mb-3 text-sm">{skill.name}</p>
                                <div className="flex justify-center space-x-1">
                                  {[1, 2, 3, 4, 5].map(rating => (
                                    <button
                                      key={rating}
                                      onClick={() => assessSkill(player.id, skill.id, rating)}
                                      disabled={isAnimating}
                                      className={`w-8 h-8 rounded-full text-xs font-bold transition-all duration-200 transform hover:scale-110 ${
                                        rating <= 2 ? 'bg-red-500 hover:bg-red-600 text-white' :
                                        rating === 3 ? 'bg-yellow-500 hover:bg-yellow-600 text-white' :
                                        rating === 4 ? 'bg-blue-500 hover:bg-blue-600 text-white' :
                                        'bg-green-500 hover:bg-green-600 text-white'
                                      } disabled:cursor-not-allowed`}
                                    >
                                      {rating}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                  
                  {getFilteredPlayers().every(player => {
                    const dayAssessments = skillAssessments[selectedDate] || {};
                    const playerAssessments = dayAssessments[player.id] || {};
                    return skills.every(skill => playerAssessments[skill.id]);
                  }) && getFilteredPlayers().length > 0 && (
                    <div className="text-center py-8">
                      <Trophy className="h-12 w-12 text-green-500 mx-auto mb-3 animate-bounce" />
                      <p className="text-gray-600 font-medium">All skills assessed for {selectedDate}!</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Development Notes Tab */}
            {activeTab === 'notes' && (
              <div>
                <h2 className="text-xl font-semibold text-gray-800 mb-6">Development Notes</h2>
                
                <div className="space-y-6">
                  {getFilteredPlayers().map(player => (
                    <div key={player.id} className="bg-gray-50 rounded-lg p-6">
                      <div className="flex items-center space-x-3 mb-4">
                        <span className={`px-2 py-1 text-xs font-medium text-white rounded-full ${ageGroupColors[player.ageGroup]}`}>
                          {player.ageGroup}
                        </span>
                        <div>
                          <p className="font-bold text-gray-800 text-lg">{player.name}</p>
                          <p className="text-sm text-gray-600">#{player.jersey} • {player.position}</p>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {skills.map(skill => {
                          const noteKey = `${player.id}-${skill.id}`;
                          const currentNote = playerNotes[player.id]?.[skill.id] || '';
                          const isEditing = editingNote === noteKey;
                          
                          return (
                            <div key={skill.id} className="bg-white rounded-lg p-4 border border-gray-200">
                              <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center space-x-2">
                                  <span className="text-lg">{skill.icon}</span>
                                  <p className="font-medium text-gray-800 text-sm">{skill.name}</p>
                                </div>
                                <button
                                  onClick={() => startEditingNote(player.id, skill.id)}
                                  className="text-blue-500 hover:text-blue-700 p-1"
                                >
                                  <Edit3 className="h-4 w-4" />
                                </button>
                              </div>
                              
                              {isEditing ? (
                                <div className="space-y-2">
                                  <textarea
                                    value={tempNote}
                                    onChange={(e) => setTempNote(e.target.value)}
                                    placeholder="Add development notes..."
                                    className="w-full p-2 border border-gray-300 rounded-md text-sm resize-none"
                                    rows="3"
                                  />
                                  <div className="flex space-x-2">
                                    <button
                                      onClick={() => saveNote(player.id, skill.id)}
                                      className="px-3 py-1 bg-green-500 text-white rounded-md text-sm hover:bg-green-600"
                                    >
                                      Save
                                    </button>
                                    <button
                                      onClick={cancelEditNote}
                                      className="px-3 py-1 bg-gray-500 text-white rounded-md text-sm hover:bg-gray-600"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <div className="text-sm text-gray-600 min-h-[60px]">
                                  {currentNote || (
                                    <span className="italic text-gray-400">
                                      No notes yet. Click edit to add development notes.
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Manage Players Tab */}
            {activeTab === 'players' && (
              <div>
                <h2 className="text-xl font-semibold text-gray-800 mb-6">Manage Players</h2>
                
                <div className="bg-gray-50 p-4 rounded-lg mb-6">
                  <h3 className="font-medium text-gray-800 mb-4">Add New Player</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                    <input
                      type="text"
                      placeholder="Player Name"
                      value={newPlayerName}
                      onChange={(e) => setNewPlayerName(e.target.value)}
                      className="border border-gray-300 rounded-md px-3 py-2"
                    />
                    <input
                      type="email"
                      placeholder="Email (optional)"
                      value={newPlayerEmail}
                      onChange={(e) => setNewPlayerEmail(e.target.value)}
                      className="border border-gray-300 rounded-md px-3 py-2"
                    />
                    <select
                      value={newPlayerAgeGroup}
                      onChange={(e) => setNewPlayerAgeGroup(e.target.value)}
                      className="border border-gray-300 rounded-md px-3 py-2"
                    >
                      {ageGroups.map(group => (
                        <option key={group} value={group}>{group}</option>
                      ))}
                    </select>
                    <input
                      type="text"
                      placeholder="Position"
                      value={newPlayerPosition}
                      onChange={(e) => setNewPlayerPosition(e.target.value)}
                      className="border border-gray-300 rounded-md px-3 py-2"
                    />
                    <div className="flex space-x-2">
                      <input
                        type="number"
                        placeholder="Jersey #"
                        value={newPlayerJersey}
                        onChange={(e) => setNewPlayerJersey(e.target.value)}
                        className="border border-gray-300 rounded-md px-3 py-2 flex-1"
                      />
                      <button
                        onClick={addPlayer}
                        className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 flex items-center whitespace-nowrap"
                      >
                        <UserPlus className="h-4 w-4 mr-2" />
                        Add
                      </button>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  {getFilteredPlayers().map(player => (
                    <div key={player.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div>
                        <div className="flex items-center space-x-3">
                          <span className={`px-2 py-1 text-xs font-medium text-white rounded-full ${ageGroupColors[player.ageGroup]}`}>
                            {player.ageGroup}
                          </span>
                          <div>
                            <p className="font-medium text-gray-800">{player.name}</p>
                            <p className="text-sm text-gray-600">
                              #{player.jersey} • {player.position} • {player.email}
                            </p>
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => removePlayer(player.id)}
                        className="px-3 py-1 text-red-600 hover:bg-red-50 rounded-md text-sm"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Reports Tab */}
            {activeTab === 'reports' && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-gray-800">Complete Team Reports</h2>
                  <button
                    onClick={exportData}
                    className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 flex items-center"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Export Complete Report
                  </button>
                </div>

                <div className="space-y-6">
                  {getFilteredPlayers().map(player => {
                    const attendanceStat = attendanceStats[player.id];
                    const playerSkillStats = skillStats[player.id];
                    const playerNotesData = playerNotes[player.id] || {};
                    const attendancePercentage = parseFloat(attendanceStat.percentage);
                    
                    return (
                      <div key={player.id} className="bg-gray-50 rounded-lg p-6">
                        {/* Player Header */}
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <div className="flex items-center space-x-3">
                              <span className={`px-2 py-1 text-xs font-medium text-white rounded-full ${ageGroupColors[player.ageGroup]}`}>
                                {player.ageGroup}
                              </span>
                              <div>
                                <p className="font-bold text-gray-800 text-lg">{player.name}</p>
                                <p className="text-sm text-gray-600">#{player.jersey} • {player.position}</p>
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className={`text-2xl font-bold ${
                              attendancePercentage >= 75 ? 'text-green-600' : 
                              attendancePercentage >= 50 ? 'text-yellow-600' : 'text-red-600'
                            }`}>
                              {attendanceStat.percentage}%
                            </p>
                            <p className="text-xs text-gray-600">Attendance</p>
                          </div>
                        </div>
                        
                        {/* Attendance Progress Bar */}
                        <div className="mb-6">
                          <div className="flex justify-between text-sm text-gray-600 mb-2">
                            <span>Attendance Progress</span>
                            <span>{attendanceStat.present}/{attendanceStat.total} sessions</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-3">
                            <div 
                              className={`h-3 rounded-full ${
                                attendancePercentage >= 75 ? 'bg-green-500' : 
                                attendancePercentage >= 50 ? 'bg-yellow-500' : 'bg-red-500'
                              }`}
                              style={{ width: `${attendancePercentage}%` }}
                            ></div>
                          </div>
                          <div className="flex justify-between text-xs text-gray-500 mt-1">
                            <span>Present: {attendanceStat.present}</span>
                            <span>Absent: {attendanceStat.absent}</span>
                          </div>
                        </div>

                        {/* Skills Assessment Grid */}
                        <div className="mb-6">
                          <h4 className="font-medium text-gray-800 mb-3">Skills Assessment</h4>
                          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                            {skills.map(skill => {
                              const skillStat = playerSkillStats[skill.id];
                              const average = parseFloat(skillStat.average);
                              let bgColor = 'bg-gray-300';
                              let textColor = 'text-gray-600';
                              
                              if (average >= 4) {
                                bgColor = 'bg-green-100';
                                textColor = 'text-green-700';
                              } else if (average >= 3) {
                                bgColor = 'bg-yellow-100';
                                textColor = 'text-yellow-700';
                              } else if (average >= 1) {
                                bgColor = 'bg-red-100';
                                textColor = 'text-red-700';
                              }
                              
                              return (
                                <div key={skill.id} className={`${bgColor} rounded-lg p-3 text-center`}>
                                  <div className="text-lg mb-1">{skill.icon}</div>
                                  <div className="text-xs text-gray-600 mb-1">{skill.name}</div>
                                  <div className={`font-bold ${textColor}`}>
                                    {average > 0 ? average : 'N/A'}
                                  </div>
                                  <div className="text-xs text-gray-500">
                                    ({skillStat.count} assessments)
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Development Notes Section */}
                        <div className="mb-4">
                          <h4 className="font-medium text-gray-800 mb-3">Development Notes</h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {skills.map(skill => {
                              const note = playerNotesData[skill.id];
                              if (!note) return null;
                              
                              return (
                                <div key={skill.id} className="bg-white rounded-lg p-3 border-l-4 border-blue-500">
                                  <div className="flex items-center space-x-2 mb-2">
                                    <span className="text-sm">{skill.icon}</span>
                                    <span className="font-medium text-gray-800 text-sm">{skill.name}</span>
                                  </div>
                                  <p className="text-xs text-gray-600">{note}</p>
                                </div>
                              );
                            })}
                            {Object.keys(playerNotesData).length === 0 && (
                              <p className="text-gray-500 italic text-sm col-span-full">No development notes recorded yet.</p>
                            )}
                          </div>
                        </div>

                        {/* Overall Performance Summary */}
                        <div className="pt-4 border-t border-gray-200">
                          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-center">
                            <div className="bg-white rounded-lg p-3">
                              <div className="text-blue-600 font-bold text-lg">
                                {attendanceStat.total > 0 ? Math.round((attendanceStat.present / attendanceStat.total) * 100) : 0}%
                              </div>
                              <div className="text-xs text-gray-600">Attendance Rate</div>
                            </div>
                            <div className="bg-white rounded-lg p-3">
                              <div className="text-purple-600 font-bold text-lg">
                                {Object.values(playerSkillStats).reduce((sum, skill) => sum + parseInt(skill.count), 0)}
                              </div>
                              <div className="text-xs text-gray-600">Total Assessments</div>
                            </div>
                            <div className="bg-white rounded-lg p-3">
                              <div className="text-green-600 font-bold text-lg">
                                {Object.values(playerSkillStats)
                                  .filter(skill => parseFloat(skill.average) >= 3)
                                  .length}/{skills.length}
                              </div>
                              <div className="text-xs text-gray-600">Skills Above Average</div>
                            </div>
                            <div className="bg-white rounded-lg p-3">
                              <div className="text-orange-600 font-bold text-lg">
                                {Object.keys(playerNotesData).length}
                              </div>
                              <div className="text-xs text-gray-600">Skills with Notes</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Team Summary */}
                <div className="mt-8 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg p-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-4">Team Summary</h3>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-green-600">{players.length}</div>
                      <div className="text-sm text-gray-600">Total Players</div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-blue-600">
                        {players.length > 0 
                          ? Math.round(Object.values(attendanceStats).reduce((sum, stat) => sum + parseFloat(stat.percentage), 0) / players.length)
                          : 0}%
                      </div>
                      <div className="text-sm text-gray-600">Average Attendance</div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-purple-600">
                        {Object.values(skillStats).reduce((total, player) => 
                          total + Object.values(player).reduce((sum, skill) => sum + parseInt(skill.count), 0), 0
                        )}
                      </div>
                      <div className="text-sm text-gray-600">Total Skill Assessments</div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-orange-600">
                        {Object.values(playerNotes).reduce((total, playerNote) => 
                          total + Object.keys(playerNote).length, 0
                        )}
                      </div>
                      <div className="text-sm text-gray-600">Development Notes</div>
                    </div> 
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SoccerTeamTracker;