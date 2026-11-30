import React, { useState } from "react";
import { X } from "lucide-react";

const SkillsField = ({ formData, setFormData }) => {
  const [currentSkill, setCurrentSkill] = useState("");

  const addSkill = () => {
    if (currentSkill.trim() && !formData.skills.includes(currentSkill.trim())) {
      setFormData((prev) => ({
        ...prev,
        skills: [...prev.skills, currentSkill.trim()],
      }));
      setCurrentSkill("");
    }
  };

  const removeSkill = (skillToRemove) => {
    setFormData((prev) => ({
      ...prev,
      skills: prev.skills.filter((skill) => skill !== skillToRemove),
    }));
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addSkill();
    }
  };

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Required Skills
      </label>
      <div className="flex gap-2 mb-3">
        <input
          type="text"
          value={currentSkill}
          onChange={(e) => setCurrentSkill(e.target.value)}
          onKeyPress={handleKeyPress}
          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
          placeholder="Add a skill (press Enter)"
        />
        <button
          type="button"
          onClick={addSkill}
          className="px-4 py-2 bg-stone-900 text-white rounded-xl hover:bg-indigo-700 transition-colors text-xs font-semibold"
        >
          Add
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        {(formData.skills || []).map((skill, index) => (
          <span
            key={index}
            className="inline-flex items-center gap-1.5 px-3 py-1 bg-stone-100 text-stone-700 rounded-full font-mono text-xs border border-stone-200"
          >
            {skill}
            <button
              type="button"
              onClick={() => removeSkill(skill)}
              className="hover:bg-stone-200 rounded-full p-0.5 transition-colors"
            >
              <X className="w-3 h-3 text-stone-500" />
            </button>
          </span>
        ))}
      </div>
    </div>
  );
};

export default SkillsField;
