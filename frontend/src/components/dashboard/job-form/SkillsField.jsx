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
      <label className="block text-sm font-medium text-on-surface-variant mb-2">
        Required Skills
      </label>
      <div className="flex gap-2 mb-3">
        <input
          type="text"
          value={currentSkill}
          onChange={(e) => setCurrentSkill(e.target.value)}
          onKeyPress={handleKeyPress}
          className="flex-1 px-4 py-2 border border-line rounded-xl bg-surface text-on-surface placeholder-on-surface-variant focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none transition-colors"
          placeholder="Add a skill (press Enter)"
        />
        <button
          type="button"
          onClick={addSkill}
          className="px-4 py-2 bg-stone-900 dark:bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors text-xs font-semibold"
        >
          Add
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        {(formData.skills || []).map((skill, index) => (
          <span
            key={index}
            className="inline-flex items-center gap-1.5 px-3 py-1 bg-surface-variant text-on-surface rounded-full font-mono text-xs border border-line"
          >
            {skill}
            <button
              type="button"
              onClick={() => removeSkill(skill)}
              className="hover:bg-surface rounded-full p-0.5 transition-colors"
            >
              <X className="w-3 h-3 text-on-surface-variant" />
            </button>
          </span>
        ))}
      </div>
    </div>
  );
};

export default SkillsField;
