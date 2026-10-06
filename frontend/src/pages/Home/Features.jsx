import { featuresData as features } from '../../data/homeData';

export default function Features() {

  return (
    <div className="w-full py-24 px-6 sm:px-40 bg-slate-50">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-blue-500 font-semibold tracking-widest uppercase text-sm mb-3">HOW WE DO THINGS</h2>
          <h3 className="text-4xl font-bold text-slate-900 mb-6">Made by sellers, for everyone.</h3>
          <p className="text-slate-500 text-lg max-w-2xl mx-auto">
            We got tired of dealing with clunky dashboards, hidden fees, and confusing tools. So we built the exact marketplace we always wished existed. Simple, fast, and actually helpful.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {features.map((feature, idx) => (
            <div key={idx} className="bg-white p-10 rounded-[2rem] border-2 border-slate-100 hover:border-slate-900 transition-all duration-300 relative overflow-hidden group hover:-translate-y-2 cursor-default">
              
              <div className="flex items-start justify-between mb-8 relative z-10">
                <div className="p-4 bg-slate-50 text-slate-800 rounded-2xl group-hover:bg-slate-900 group-hover:text-white transition-colors duration-300">
                  {feature.icon}
                </div>
                <span className="text-6xl font-black text-slate-50 group-hover:text-slate-100 transition-colors duration-300 select-none">
                  {feature.num}
                </span>
              </div>

              <h4 className="text-2xl font-black text-slate-900 mb-4 tracking-tight relative z-10">
                {feature.title}
              </h4>
              
              <p className="text-slate-600 text-lg font-medium leading-relaxed relative z-10">
                {feature.description}
              </p>
              
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
